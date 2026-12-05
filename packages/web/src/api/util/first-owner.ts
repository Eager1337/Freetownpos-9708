import { count } from "drizzle-orm";
import { db } from "../database";
import { sessions, users } from "../database/schema";
import { newId } from "./ids";
import { hashPassword } from "./password";

export async function createFirstOwner(input: { fullName: string; username: string; password: string }, token?: string) {
  const passwordHash = await hashPassword(input.password);
  return db.transaction(async (tx) => {
    const [{ n }] = await tx.select({ n: count() }).from(users);
    if (n > 0) return null;
    const createdAt = Date.now();
    const [row] = await tx.insert(users).values({ id: newId(), username: input.username.trim().toLowerCase(), fullName: input.fullName.trim(), role: "admin", active: true, passwordHash, createdAt }).returning();
    if (token) await tx.insert(sessions).values({ token, userId: row.id, createdAt });
    return row;
  });
}
