import { createHash } from "node:crypto";
import { z } from "zod";
import { eq, desc, inArray, sql, and, gte, lt, or, like, type SQL } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { authed } from "../middleware/auth";
import { db } from "../database";
import * as schema from "../database/schema";
import { newId, dayKey, dayRange } from "../util/ids";
import { audit } from "../util/audit";

const discountInput = z
  .object({ type: z.enum(["percent", "fixed"]), value: z.number().int().min(0) })
  .refine((d) => d.type !== "percent" || d.value <= 100, "A percentage discount cannot be over 100");

type Discount = z.infer<typeof discountInput>;

/** Discount in Leones for an amount. Fixed discounts are capped at the amount. */
function discountAmount(amount: number, d: Discount | undefined) {
  if (!d || d.value === 0) return 0;
  if (d.type === "percent") return Math.round((amount * d.value) / 100);
  return Math.min(d.value, amount);
}

// SQLite has one writer per database file. Keep same-process checkouts ordered;
// the write transaction still protects the read-check-write sequence across processes.
let saleQueue: Promise<void> = Promise.resolve();
function serializeSale<T>(work: () => Promise<T>): Promise<T> {
  const result = saleQueue.then(work, work);
  saleQueue = result.then(() => undefined, () => undefined);
  return result;
}

export const sales = {
  /**
   * Completes a sale. Prices and costs are read from the server, never trusted from the client.
   * Checks stock, discount limits and credit limits, then writes the sale, its lines,
   * the stock movements and any credit charge in one transaction.
   */
  create: authed
    .input(
      z.object({
        idempotencyKey: z.string().uuid(),
        items: z
          .array(z.object({ productId: z.string(), qty: z.number().int().positive(), discount: discountInput.optional() }))
          .min(1, "Add at least one item"),
        paymentMethod: z.enum(["cash", "mobile_money", "credit"]),
        amountTendered: z.number().int().min(0),
        customerId: z.string().optional(),
        discount: discountInput.optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      const requestHash = createHash("sha256")
        .update(JSON.stringify({ userId: context.user.id, ...input, idempotencyKey: undefined }))
        .digest("hex");
      return serializeSale(() => db.transaction(async (tx) => {
        // A write transaction serializes this lookup with the stock check and inserts.
        // A transport retry with the same key returns the first committed result.
        const [previous] = await tx.select().from(schema.sales).where(eq(schema.sales.idempotencyKey, input.idempotencyKey));
        if (previous) {
          if (previous.requestHash !== requestHash) {
            throw new ORPCError("CONFLICT", { message: "This checkout key was already used for a different sale. Start a new checkout." });
          }
          return {
            id: previous.id,
            receiptNo: previous.receiptNo,
            subtotal: previous.subtotal,
            discount: previous.discount,
            total: previous.total,
            change: previous.change,
            paymentMethod: previous.paymentMethod,
          };
        }

        const ids = [...new Set(input.items.map((i) => i.productId))];
        const products = await tx.select().from(schema.products).where(inArray(schema.products.id, ids));
        const byId = new Map(products.map((p) => [p.id, p]));
        const stockRows = await tx
          .select({ productId: schema.stockMovements.productId, qty: sql<number>`sum(${schema.stockMovements.qty})` })
          .from(schema.stockMovements)
          .groupBy(schema.stockMovements.productId);
        const levels = Object.fromEntries(stockRows.map((r) => [r.productId, Number(r.qty)]));
        const wanted = new Map<string, number>();
        for (const i of input.items) wanted.set(i.productId, (wanted.get(i.productId) ?? 0) + i.qty);

        const lines = input.items.map((i) => {
          const p = byId.get(i.productId);
          if (!p || !p.active) throw new ORPCError("NOT_FOUND", { message: "A product is no longer available" });
          if ((levels[p.id] ?? 0) < (wanted.get(p.id) ?? 0)) {
            throw new ORPCError("BAD_REQUEST", { message: `Only ${levels[p.id] ?? 0} of ${p.name} in stock` });
          }
          const gross = p.sellPrice * i.qty;
          const discount = discountAmount(gross, i.discount);
          return { product: p, qty: i.qty, gross, discount, lineTotal: gross - discount };
        });

        const subtotal = lines.reduce((sum, line) => sum + line.gross, 0);
        const afterLines = lines.reduce((sum, line) => sum + line.lineTotal, 0);
        const saleDiscount = discountAmount(afterLines, input.discount);
        const discount = subtotal - afterLines + saleDiscount;
        const total = subtotal - discount;

        if (discount > 0 && context.user.role !== "admin") {
          const [settings] = await tx.select().from(schema.settings).where(eq(schema.settings.id, "shop"));
          const cashierMaxDiscountPct = settings?.cashierMaxDiscountPct ?? 10;
          if (subtotal > 0 && (discount / subtotal) * 100 > cashierMaxDiscountPct + 1e-9) {
            throw new ORPCError("FORBIDDEN", {
              message: `Cashiers can give at most ${cashierMaxDiscountPct}% off. Ask an admin for a bigger discount.`,
            });
          }
        }

        let customer: typeof schema.customers.$inferSelect | undefined;
        if (input.customerId) {
          [customer] = await tx.select().from(schema.customers).where(eq(schema.customers.id, input.customerId));
          if (!customer || !customer.active) throw new ORPCError("NOT_FOUND", { message: "Customer not found" });
        }
        if (input.paymentMethod === "credit") {
          if (!customer) throw new ORPCError("BAD_REQUEST", { message: "Choose a customer to put this sale on their tab" });
          if (customer.creditLimit <= 0) {
            throw new ORPCError("FORBIDDEN", { message: `${customer.name} is not allowed credit. An admin can set a credit limit.` });
          }
          const [balanceRow] = await tx
            .select({ balance: sql<number>`coalesce(sum(${schema.customerLedger.amount}), 0)` })
            .from(schema.customerLedger)
            .where(eq(schema.customerLedger.customerId, customer.id));
          const owed = Number(balanceRow?.balance ?? 0);
          if (owed + total > customer.creditLimit) {
            throw new ORPCError("BAD_REQUEST", {
              message: `Over ${customer.name}'s credit limit. They owe ${owed.toLocaleString("en-GB")} of ${customer.creditLimit.toLocaleString("en-GB")}.`,
            });
          }
        }
        if (input.paymentMethod === "cash" && input.amountTendered < total) {
          throw new ORPCError("BAD_REQUEST", { message: "Cash tendered is less than the total" });
        }
        const change = input.paymentMethod === "cash" ? input.amountTendered - total : 0;
        const tendered = input.paymentMethod === "cash" ? input.amountTendered : input.paymentMethod === "credit" ? 0 : total;
        const now = Date.now();
        const saleId = newId();
        const receiptNo = `FT-${dayKey(now).replace(/-/g, "")}-${saleId.slice(0, 5).toUpperCase()}`;

        await tx.insert(schema.sales).values({
          id: saleId,
          receiptNo,
          idempotencyKey: input.idempotencyKey,
          requestHash,
          userId: context.user.id,
          paymentMethod: input.paymentMethod,
          customerId: customer?.id ?? null,
          subtotal,
          discount,
          total,
          amountTendered: tendered,
          change,
          createdAt: now,
        });
        await tx.insert(schema.saleItems).values(
          lines.map((line) => ({
            id: newId(),
            saleId,
            productId: line.product.id,
            productName: line.product.name,
            qty: line.qty,
            unitPrice: line.product.sellPrice,
            costPrice: line.product.costPrice,
            discount: line.discount,
            lineTotal: line.lineTotal,
          })),
        );
        await tx.insert(schema.stockMovements).values(
          lines.map((line) => ({
            id: newId(),
            productId: line.product.id,
            type: "sale" as const,
            qty: -line.qty,
            reason: `Sale ${receiptNo}`,
            saleId,
            userId: context.user.id,
            createdAt: now,
          })),
        );
        if (input.paymentMethod === "credit" && customer) {
          await tx.insert(schema.customerLedger).values({
            id: newId(),
            customerId: customer.id,
            type: "charge",
            amount: total,
            saleId,
            note: `Sale ${receiptNo}`,
            userId: context.user.id,
            createdAt: now,
          });
          await audit(context.user, "sale", "credit", `Put ${receiptNo} (${total.toLocaleString("en-GB")}) on ${customer.name}'s tab`, tx);
        }
        if (discount > 0) {
          await audit(
            context.user,
            "sale",
            "discount",
            `Gave ${discount.toLocaleString("en-GB")} off on ${receiptNo} (${Math.round((discount / Math.max(1, subtotal)) * 100)}% of ${subtotal.toLocaleString("en-GB")})`,
            tx,
          );
        }
        return { id: saleId, receiptNo, subtotal, discount, total, change, paymentMethod: input.paymentMethod };
      }));
    }),

  /** Receipt with its lines, cashier and customer. */
  get: authed.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const [row] = await db
      .select({ sale: schema.sales, cashierName: schema.users.fullName, customerName: schema.customers.name })
      .from(schema.sales)
      .innerJoin(schema.users, eq(schema.sales.userId, schema.users.id))
      .leftJoin(schema.customers, eq(schema.sales.customerId, schema.customers.id))
      .where(eq(schema.sales.id, input.id));
    if (!row) throw new ORPCError("NOT_FOUND", { message: "Sale not found" });
    const items = await db.select().from(schema.saleItems).where(eq(schema.saleItems.saleId, input.id));
    const { idempotencyKey: _key, requestHash: _hash, ...sale } = row.sale;
    return {
      ...sale,
      cashierName: row.cashierName,
      customerName: row.customerName,
      items: items.map(({ costPrice: _cost, ...i }) => i),
    };
  }),

  recent: authed.input(z.object({ limit: z.number().int().min(1).max(100).default(30) })).handler(async ({ input }) => {
    return db
      .select({
        id: schema.sales.id,
        receiptNo: schema.sales.receiptNo,
        paymentMethod: schema.sales.paymentMethod,
        total: schema.sales.total,
        createdAt: schema.sales.createdAt,
        cashierName: schema.users.fullName,
        itemCount: sql<number>`(select count(*) from ${schema.saleItems} where ${schema.saleItems.saleId} = ${schema.sales.id})`,
      })
      .from(schema.sales)
      .innerJoin(schema.users, eq(schema.sales.userId, schema.users.id))
      .orderBy(desc(schema.sales.createdAt))
      .limit(input.limit);
  }),

  /** Receipts search: by receipt number, customer or cashier, a day range and payment method. */
  list: authed
    .input(
      z.object({
        q: z.string().optional(),
        method: z.enum(["cash", "mobile_money", "credit"]).optional(),
        from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      }),
    )
    .handler(async ({ input }) => {
      const where: SQL[] = [];
      if (input.method) where.push(eq(schema.sales.paymentMethod, input.method));
      if (input.from) where.push(gte(schema.sales.createdAt, dayRange(input.from).start));
      if (input.to) where.push(lt(schema.sales.createdAt, dayRange(input.to).end));
      const q = input.q?.trim();
      if (q) {
        const pat = `%${q}%`;
        const match = or(like(schema.sales.receiptNo, pat), like(schema.customers.name, pat), like(schema.users.fullName, pat));
        if (match) where.push(match);
      }
      const rows = await db
        .select({
          id: schema.sales.id,
          receiptNo: schema.sales.receiptNo,
          paymentMethod: schema.sales.paymentMethod,
          subtotal: schema.sales.subtotal,
          discount: schema.sales.discount,
          total: schema.sales.total,
          createdAt: schema.sales.createdAt,
          cashierName: schema.users.fullName,
          customerName: schema.customers.name,
          itemCount: sql<number>`(select coalesce(sum(${schema.saleItems.qty}), 0) from ${schema.saleItems} where ${schema.saleItems.saleId} = ${schema.sales.id})`,
        })
        .from(schema.sales)
        .innerJoin(schema.users, eq(schema.sales.userId, schema.users.id))
        .leftJoin(schema.customers, eq(schema.sales.customerId, schema.customers.id))
        .where(where.length ? and(...where) : undefined)
        .orderBy(desc(schema.sales.createdAt))
        .limit(300);
      return rows.map((r) => ({ ...r, itemCount: Number(r.itemCount) }));
    }),
};
