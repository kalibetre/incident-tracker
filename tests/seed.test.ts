import { describe, expect, it } from "vitest";

import { users } from "~/db/schema";
import { seedAccounts, seedUsers } from "~/db/seed-data";
import { verifyPassword } from "~/server/password";

import { useTestDb } from "./helpers/test-db";

describe("seedUsers", () => {
  const db = useTestDb();

  it("creates a driver and a manager", async () => {
    await seedUsers(db());

    const rows = await db()
      .select({ email: users.email, role: users.role })
      .from(users);

    expect(rows).toEqual(
      expect.arrayContaining([
        { email: "driver@example.com", role: "driver" },
        { email: "manager@example.com", role: "manager" },
      ]),
    );
    expect(rows).toHaveLength(seedAccounts.length);
  });

  it("stores passwords hashed, verifiable with the documented credentials", async () => {
    await seedUsers(db());

    const rows = await db()
      .select({ email: users.email, passwordHash: users.passwordHash })
      .from(users);

    for (const account of seedAccounts) {
      const row = rows.find((r) => r.email === account.email);
      expect(row).toBeDefined();
      expect(row!.passwordHash).not.toContain(account.password);
      expect(verifyPassword(account.password, row!.passwordHash)).toBe(true);
      expect(verifyPassword("wrong-password", row!.passwordHash)).toBe(false);
    }
  });

  it("is safe to run twice", async () => {
    await seedUsers(db());
    await seedUsers(db());

    const rows = await db().select({ id: users.id }).from(users);
    expect(rows).toHaveLength(seedAccounts.length);
  });
});
