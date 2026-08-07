import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { incidents, users } from "~/db/schema";

import { useTestDb } from "./helpers/test-db";

/**
 * The enum columns are plain `text` in SQLite. These prove the CHECK
 * constraints are really there, so a bad value fails rather than being stored.
 */
describe("schema constraints", () => {
  const db = useTestDb();

  async function insertDriver() {
    const [row] = await db()
      .insert(users)
      .values({
        email: "driver@example.com",
        passwordHash: "irrelevant",
        role: "driver",
      })
      .returning({ id: users.id });
    return row!.id;
  }

  it("rejects a user role outside the enum", async () => {
    await expect(
      db().insert(users).values({
        email: "nobody@example.com",
        passwordHash: "irrelevant",
        role: "admin" as never,
      }),
    ).rejects.toThrow(/CHECK constraint failed/i);
  });

  it("rejects an email that is already taken", async () => {
    await insertDriver();

    await expect(
      db().insert(users).values({
        email: "driver@example.com",
        passwordHash: "irrelevant",
        role: "manager",
      }),
    ).rejects.toThrow(/UNIQUE constraint failed/i);
  });

  it.each(["type", "severity", "status"] as const)(
    "rejects an incident %s outside the enum",
    async (column) => {
      const submittedBy = await insertDriver();
      const valid = {
        type: "near_miss",
        location: "Depot 3",
        description: "Clipped a bollard reversing.",
        severity: "low",
        occurredAt: new Date(),
        submittedBy,
        submittedAt: new Date(),
        status: "submitted",
      } as const;

      await expect(
        db()
          .insert(incidents)
          .values({ ...valid, [column]: "not-a-real-value" }),
      ).rejects.toThrow(/CHECK constraint failed/i);
    },
  );

  it("rejects an incident whose submitter does not exist", async () => {
    await expect(
      db().insert(incidents).values({
        type: "near_miss",
        location: "Depot 3",
        description: "Clipped a bollard reversing.",
        severity: "low",
        occurredAt: new Date(),
        submittedBy: 9999,
        submittedAt: new Date(),
      }),
    ).rejects.toThrow(/FOREIGN KEY constraint failed/i);
  });

  it("defaults a new incident to submitted with no resolution note", async () => {
    const submittedBy = await insertDriver();
    await db().insert(incidents).values({
      type: "cargo_damage",
      location: "M6 northbound",
      description: "Pallet shifted in transit.",
      severity: "medium",
      occurredAt: new Date(),
      submittedBy,
      submittedAt: new Date(),
    });

    const [row] = await db()
      .select({
        status: incidents.status,
        resolutionNote: incidents.resolutionNote,
      })
      .from(incidents);

    expect(row).toEqual({ status: "submitted", resolutionNote: null });
  });

  it("round-trips timestamps as dates", async () => {
    const submittedBy = await insertDriver();
    const occurredAt = new Date("2026-08-01T09:30:00.000Z");

    await db().insert(incidents).values({
      type: "vehicle_collision",
      location: "Depot 1",
      description: "Wing mirror clipped.",
      severity: "high",
      occurredAt,
      submittedBy,
      submittedAt: new Date(),
    });

    const [row] = await db()
      .select({ occurredAt: incidents.occurredAt })
      .from(incidents);

    expect(row?.occurredAt).toEqual(occurredAt);
  });

  it("gives every table a clean slate between tests", async () => {
    const [row] = await db()
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(incidents);

    expect(row?.count).toBe(0);
  });
});
