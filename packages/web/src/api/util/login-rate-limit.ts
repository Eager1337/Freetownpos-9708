import { createHash } from "node:crypto";
import { and, eq, lt } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";

export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const ACCOUNT_IP_LIMIT = 5;
const IP_LIMIT = 30;

export type LoginReservation = {
  allowed: true;
  buckets: Array<{ keyHash: string; windowStartedAt: number }>;
} | {
  allowed: false;
  retryAfterSeconds: number;
};

let writeQueue: Promise<void> = Promise.resolve();
let lastCleanupAt = 0;

function serialized<T>(operation: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(operation, operation);
  writeQueue = result.then(() => undefined, () => undefined);
  return result;
}

function keyHash(value: string): string {
  return createHash("sha256").update(`freetownpos-login-limit\0${value}`).digest("hex");
}

function clientAddress(headers: Headers): string {
  // In hosted environments, accept forwarding headers only from a trusted proxy that
  // overwrites client-supplied values. Local installs share one loopback bucket.
  const forwarded = headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  const real = headers.get("x-real-ip")?.trim();
  const address = forwarded || real || "local";
  return address.slice(0, 128).toLowerCase();
}

function bucketsFor(username: string, headers: Headers) {
  const account = username.trim().toLowerCase();
  const address = clientAddress(headers);
  return [
    { keyHash: keyHash(`account-ip:${account}\0${address}`), limit: ACCOUNT_IP_LIMIT },
    { keyHash: keyHash(`ip:${address}`), limit: IP_LIMIT },
  ];
}

/** Atomically reserve one attempt in every applicable bucket. Failed logins keep it. */
export async function reserveLoginAttempt(username: string, headers: Headers, now = Date.now()): Promise<LoginReservation> {
  const buckets = bucketsFor(username, headers);
  return serialized(() => db.transaction(async (tx) => {
    const rows = new Map<string, typeof schema.loginRateLimits.$inferSelect>();
    for (const bucket of buckets) {
      const [row] = await tx.select().from(schema.loginRateLimits).where(eq(schema.loginRateLimits.keyHash, bucket.keyHash));
      if (row) rows.set(bucket.keyHash, row);
      if (row && now - row.windowStartedAt < LOGIN_WINDOW_MS && row.attempts >= bucket.limit) {
        return {
          allowed: false as const,
          retryAfterSeconds: Math.max(1, Math.ceil((row.windowStartedAt + LOGIN_WINDOW_MS - now) / 1000)),
        };
      }
    }

    const reserved = [] as Array<{ keyHash: string; windowStartedAt: number }>;
    for (const bucket of buckets) {
      const row = rows.get(bucket.keyHash);
      const expired = !row || now - row.windowStartedAt >= LOGIN_WINDOW_MS;
      const windowStartedAt = expired ? now : row.windowStartedAt;
      if (!row) {
        await tx.insert(schema.loginRateLimits).values({ keyHash: bucket.keyHash, windowStartedAt, attempts: 1, updatedAt: now });
      } else {
        await tx.update(schema.loginRateLimits)
          .set({ windowStartedAt, attempts: expired ? 1 : row.attempts + 1, updatedAt: now })
          .where(eq(schema.loginRateLimits.keyHash, bucket.keyHash));
      }
      reserved.push({ keyHash: bucket.keyHash, windowStartedAt });
    }

    if (now - lastCleanupAt >= 60 * 60 * 1000) {
      await tx.delete(schema.loginRateLimits).where(lt(schema.loginRateLimits.updatedAt, now - LOGIN_WINDOW_MS * 2));
      lastCleanupAt = now;
    }
    return { allowed: true as const, buckets: reserved };
  }));
}

/** Successful authentication frees its reserved slots; failed passwords keep them. */
export async function releaseLoginAttempt(reservation: LoginReservation): Promise<void> {
  if (!reservation.allowed) return;
  await serialized(() => db.transaction(async (tx) => {
    for (const bucket of reservation.buckets) {
      const [row] = await tx.select().from(schema.loginRateLimits).where(eq(schema.loginRateLimits.keyHash, bucket.keyHash));
      if (!row || row.windowStartedAt !== bucket.windowStartedAt) continue;
      if (row.attempts <= 1) {
        await tx.delete(schema.loginRateLimits)
          .where(and(eq(schema.loginRateLimits.keyHash, bucket.keyHash), eq(schema.loginRateLimits.windowStartedAt, bucket.windowStartedAt)));
      } else {
        await tx.update(schema.loginRateLimits)
          .set({ attempts: row.attempts - 1, updatedAt: Date.now() })
          .where(and(eq(schema.loginRateLimits.keyHash, bucket.keyHash), eq(schema.loginRateLimits.windowStartedAt, bucket.windowStartedAt)));
      }
    }
  }));
}
