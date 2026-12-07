import { beforeEach, describe, expect, test } from "bun:test";
import { createRouterClient } from "@orpc/server";
import { db } from "../database";
import * as schema from "../database/schema";
import { router } from "../index";
import { hashPassword } from "../util/password";
import { LOGIN_WINDOW_MS } from "../util/login-rate-limit";
import { newId } from "../util/ids";

const username = "rate-limit-owner";
const password = "correct horse battery";
const headers = new Headers({ "x-forwarded-for": "198.51.100.42" });
const api = createRouterClient(router, { context: { headers } });

beforeEach(async () => {
  await db.delete(schema.sessions);
  await db.delete(schema.loginRateLimits);
  await db.delete(schema.users);
  await db.insert(schema.users).values({
    id: newId(),
    username,
    fullName: "Rate Limit Test Owner",
    role: "admin",
    passwordHash: await hashPassword(password),
    active: true,
    createdAt: Date.now(),
  });
});

describe("auth.login rate limit (isolated SQLite integration database)", () => {
  test("five bad attempts are rejected normally and the next request gets the standard rate-limit error", async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await expect(api.auth.login({ username, password: "wrong password" })).rejects.toThrow("Wrong username or password");
    }
    let blocked: unknown;
    try {
      await api.auth.login({ username, password: "wrong password" });
    } catch (error) {
      blocked = error;
    }
    expect(blocked).toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect((blocked as { data: { retryAfterSeconds: number } }).data.retryAfterSeconds).toBeGreaterThan(0);
    const rows = await db.select().from(schema.loginRateLimits);
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.attempts === 5)).toBe(true);
  });

  test("a successful login releases its reserved slots and expired windows allow login again", async () => {
    await expect(api.auth.login({ username, password: "wrong password" })).rejects.toThrow("Wrong username or password");
    const session = await api.auth.login({ username, password });
    expect(session.user.username).toBe(username);
    let rows = await db.select().from(schema.loginRateLimits);
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.attempts === 1)).toBe(true);

    await db.update(schema.loginRateLimits).set({ windowStartedAt: Date.now() - LOGIN_WINDOW_MS - 1 });
    const recovered = await api.auth.login({ username, password });
    expect(recovered.user.username).toBe(username);
  });

  test("parallel invalid logins cannot exceed the five-attempt account/IP allowance", async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () => api.auth.login({ username, password: "wrong password" })),
    );
    const messages = results.map((result) => result.status === "rejected" ? String(result.reason) : "ok");
    expect(messages.filter((message) => message.includes("Wrong username or password"))).toHaveLength(5);
    expect(messages.filter((message) => message.includes("Too many login attempts"))).toHaveLength(3);
    const rows = await db.select().from(schema.loginRateLimits);
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.attempts === 5)).toBe(true);
  });

  test("the IP-wide allowance catches attempts spread across many usernames", async () => {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await expect(api.auth.login({ username: `missing-${attempt}`, password: "wrong password" })).rejects.toThrow("Wrong username or password");
    }
    await expect(api.auth.login({ username: "another-missing-user", password: "wrong password" })).rejects.toThrow("Too many login attempts");
    const rows = await db.select().from(schema.loginRateLimits);
    expect(rows.some((row) => row.attempts === 30)).toBe(true);
  });
});
