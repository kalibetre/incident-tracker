import { beforeEach, describe, expect, it } from "vitest";

import { seedAccounts, seedUsers } from "~/db/seed-data";
import {
  getCurrentSession,
  login,
  logout,
  type AuthSession,
  type AuthSessionStore,
} from "~/server/auth.operations";

import { useTestDb } from "./helpers/test-db";

class TestSessionStore implements AuthSessionStore {
  data: AuthSession | undefined;

  async update(data: AuthSession) {
    this.data = data;
  }

  async clear() {
    this.data = undefined;
  }
}

describe("authentication", () => {
  const db = useTestDb();
  let session: TestSessionStore;

  beforeEach(async () => {
    await seedUsers(db());
    session = new TestSessionStore();
  });

  it.each(seedAccounts)(
    "logs the $role in with the role attached to the session",
    async (account) => {
      await expect(
        login(
          { email: account.email, password: account.password },
          session,
        ),
      ).resolves.toEqual({
        userId: expect.any(Number),
        email: account.email,
        role: account.role,
      });

      expect(session.data).toEqual({
        userId: expect.any(Number),
        email: account.email,
        role: account.role,
      });
    },
  );

  it.each([
    { email: "driver@example.com", password: "wrong-password" },
    { email: "missing@example.com", password: "wrong-password" },
    { email: "", password: "" },
  ])("rejects invalid credentials without creating a session", async (input) => {
    await expect(login(input, session)).rejects.toThrow(
      "Invalid email or password.",
    );

    expect(session.data).toBeUndefined();
  });

  it("logs out by ending the session", async () => {
    const driver = seedAccounts[0];
    await login(
      { email: driver.email, password: driver.password },
      session,
    );

    await expect(logout(session)).resolves.toEqual({ success: true });
    expect(session.data).toBeUndefined();
  });

  it("reads the authenticated user from the current session", async () => {
    const manager = seedAccounts[1];
    const authenticatedUser = await login(
      { email: manager.email, password: manager.password },
      session,
    );

    await expect(getCurrentSession(session)).resolves.toEqual(authenticatedUser);
  });
});
