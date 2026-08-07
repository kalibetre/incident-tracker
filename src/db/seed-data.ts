import { eq } from "drizzle-orm";

import { hashPassword } from "../server/password";
import type { Db } from "./client";
import { users, type UserRole } from "./schema";

export type SeedAccount = {
  email: string;
  password: string;
  role: UserRole;
};

/**
 * The accounts every environment starts with. There is no self-service signup,
 * so these are the only way into the app until more users are provisioned.
 * Tests import these rather than hard-coding credentials of their own.
 */
export const seedAccounts = [
  { email: "driver@example.com", password: "driver-password", role: "driver" },
  {
    email: "manager@example.com",
    password: "manager-password",
    role: "manager",
  },
] as const satisfies ReadonlyArray<SeedAccount>;

/** Inserts the seed accounts, leaving any that already exist untouched. */
export async function seedUsers(
  db: Db,
  accounts: ReadonlyArray<SeedAccount> = seedAccounts,
) {
  for (const account of accounts) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, account.email))
      .limit(1);
    if (existing.length > 0) continue;

    await db.insert(users).values({
      email: account.email,
      passwordHash: hashPassword(account.password),
      role: account.role,
    });
  }
}
