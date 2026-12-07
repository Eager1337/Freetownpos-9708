import { afterAll, afterEach, beforeEach, describe, expect, test } from "bun:test";
import { createClient } from "@libsql/client";
import { createRouterClient } from "@orpc/server";
import { eq } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { newId } from "../util/ids";
import { router } from "../index";

const raw = createClient({ url: process.env.DATABASE_URL! });
const token = "integration-test-session";
let userId = "";
let productId = "";
let api: ReturnType<typeof createRouterClient<typeof router>>;

async function reset() {
  await db.delete(schema.auditLog);
  await db.delete(schema.customerLedger);
  await db.delete(schema.customers);
  await db.delete(schema.stockMovements);
  await db.delete(schema.saleItems);
  await db.delete(schema.sales);
  await db.delete(schema.sessions);
  await db.delete(schema.users);
  await db.delete(schema.products);
  userId = newId();
  productId = newId();
  await db.insert(schema.users).values({
    id: userId,
    username: "integration-admin",
    fullName: "Integration Admin",
    role: "admin",
    passwordHash: "test-only",
    active: true,
    createdAt: Date.now(),
  });
  await db.insert(schema.sessions).values({ token, userId, createdAt: Date.now() });
  await db.insert(schema.products).values({
    id: productId,
    sku: "TEST-001",
    barcode: null,
    name: "Test rice",
    category: "Test",
    costPrice: 5,
    sellPrice: 10,
    reorderLevel: 1,
    active: true,
    createdAt: Date.now(),
  });
  await db.insert(schema.stockMovements).values({
    id: newId(),
    productId,
    type: "receive",
    qty: 1,
    reason: "Integration fixture",
    saleId: null,
    userId,
    createdAt: Date.now(),
  });
  api = createRouterClient(router, { context: { headers: new Headers({ authorization: `Bearer ${token}` }) } });
}

beforeEach(reset);
afterEach(async () => {
  await raw.execute("DROP TRIGGER IF EXISTS fail_discount_audit");
});

afterAll(async () => {
  await raw.close();
});

describe("sales.create reliability (isolated SQLite integration database)", () => {
  test("simultaneous distinct sales cannot oversell the final unit", async () => {
    const base = { items: [{ productId, qty: 1 }], paymentMethod: "cash" as const, amountTendered: 10 };
    const results = await Promise.allSettled([
      api.sales.create({ ...base, idempotencyKey: crypto.randomUUID() }),
      api.sales.create({ ...base, idempotencyKey: crypto.randomUUID() }),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((r) => r.status === "rejected")).toHaveLength(1);
    const stock = await db.select({ qty: schema.stockMovements.qty }).from(schema.stockMovements).where(eq(schema.stockMovements.productId, productId));
    expect(stock.reduce((sum, row) => sum + row.qty, 0)).toBe(0);
    expect(await db.select().from(schema.sales)).toHaveLength(1);
  });

  test("a retried checkout returns the first receipt and changes stock only once", async () => {
    const idempotencyKey = crypto.randomUUID();
    const input = { idempotencyKey, items: [{ productId, qty: 1 }], paymentMethod: "cash" as const, amountTendered: 12 };
    const [first, retry] = await Promise.all([api.sales.create(input), api.sales.create(input)]);
    expect(retry.id).toBe(first.id);
    expect(retry.receiptNo).toBe(first.receiptNo);
    expect(first.subtotal).toBe(10);
    expect(first.total).toBe(10);
    expect(first.change).toBe(2);
    expect(await db.select().from(schema.sales)).toHaveLength(1);
    const movements = await db.select().from(schema.stockMovements);
    expect(movements.reduce((sum, row) => sum + row.qty, 0)).toBe(0);
  });

  test("reusing a key with a different sale payload is rejected without another write", async () => {
    const idempotencyKey = crypto.randomUUID();
    const input = { idempotencyKey, items: [{ productId, qty: 1 }], paymentMethod: "cash" as const, amountTendered: 10 };
    const original = await api.sales.create(input);
    await expect(api.sales.create({ ...input, amountTendered: 11 })).rejects.toThrow("different sale");
    expect(await db.select().from(schema.sales)).toHaveLength(1);
    expect((await db.select().from(schema.sales))[0]?.id).toBe(original.id);
  });

  test("discount and tender arithmetic preserve whole-Leone totals and change", async () => {
    const result = await api.sales.create({
      idempotencyKey: crypto.randomUUID(),
      items: [{ productId, qty: 1, discount: { type: "percent", value: 10 } }],
      paymentMethod: "cash",
      amountTendered: 10,
    });
    expect(result.subtotal).toBe(10);
    expect(result.discount).toBe(1);
    expect(result.total).toBe(9);
    expect(result.change).toBe(1);
    expect((await db.select().from(schema.sales))[0]?.amountTendered).toBe(10);
  });

  test("concurrent credit sales cannot exceed a customer's credit limit", async () => {
    const customerId = newId();
    await db.insert(schema.customers).values({
      id: customerId,
      name: "Credit Test Customer",
      phone: null,
      note: null,
      creditLimit: 15,
      active: true,
      createdAt: Date.now(),
    });
    await db.insert(schema.stockMovements).values({
      id: newId(),
      productId,
      type: "receive",
      qty: 1,
      reason: "Second test unit",
      saleId: null,
      userId,
      createdAt: Date.now(),
    });
    const sale = (idempotencyKey: string) => api.sales.create({
      idempotencyKey,
      items: [{ productId, qty: 1 }],
      paymentMethod: "credit",
      amountTendered: 0,
      customerId,
    });
    const outcomes = await Promise.allSettled([sale(crypto.randomUUID()), sale(crypto.randomUUID())]);
    expect(outcomes.filter((outcome) => outcome.status === "fulfilled")).toHaveLength(1);
    expect(outcomes.filter((outcome) => outcome.status === "rejected")).toHaveLength(1);
    const ledger = await db.select().from(schema.customerLedger).where(eq(schema.customerLedger.customerId, customerId));
    expect(ledger).toHaveLength(1);
    expect(ledger[0]?.amount).toBe(10);
  });

  test("an error after sale rows are inserted rolls back the complete transaction", async () => {
    await raw.execute(`CREATE TRIGGER fail_discount_audit BEFORE INSERT ON audit_log
      WHEN NEW.area = 'sale' AND NEW.action = 'discount'
      BEGIN SELECT RAISE(ABORT, 'simulated audit write failure'); END`);
    const input = {
      idempotencyKey: crypto.randomUUID(),
      items: [{ productId, qty: 1 }],
      paymentMethod: "cash" as const,
      amountTendered: 10,
      discount: { type: "fixed" as const, value: 1 },
    };
    await expect(api.sales.create(input)).rejects.toThrow();
    expect(await db.select().from(schema.sales)).toHaveLength(0);
    expect(await db.select().from(schema.saleItems)).toHaveLength(0);
    const movements = await db.select().from(schema.stockMovements);
    expect(movements).toHaveLength(1);
    expect(movements[0]?.type).toBe("receive");
  });
});
