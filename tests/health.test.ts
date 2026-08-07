import { describe, expect, it } from "vitest";

import { users } from "~/db/schema";
import { checkHealth } from "~/server/health";

import { useTestDb } from "./helpers/test-db";

describe("checkHealth", () => {
  const db = useTestDb();

  it("reports ok against the test database", async () => {
    await expect(checkHealth()).resolves.toEqual({ ok: true, userCount: 0 });
  });

  it("reads state written to the test database", async () => {
    await db().insert(users).values({
      email: "someone@example.com",
      passwordHash: "irrelevant",
      role: "driver",
    });

    await expect(checkHealth()).resolves.toEqual({ ok: true, userCount: 1 });
  });

  it("starts each test from an empty database", async () => {
    await expect(checkHealth()).resolves.toEqual({ ok: true, userCount: 0 });
  });
});
