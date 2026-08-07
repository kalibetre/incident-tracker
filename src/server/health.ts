import { createServerFn } from "@tanstack/react-start";
import { sql } from "drizzle-orm";

import { getDb } from "~/db/client";
import { users } from "~/db/schema";

export type Health = { ok: boolean; userCount: number };

/**
 * Proves the server-function seam and the database behind it are both live.
 * Exists so the scaffold can be smoke-tested end to end before any feature
 * operations exist.
 *
 * This is an *operation*: the complete behavior of the `health` server
 * function, callable directly from tests. See `docs/agents/server-functions.md`.
 */
export async function checkHealth(): Promise<Health> {
  const db = getDb();
  const [row] = await db
    .select({ userCount: sql<number>`count(*)`.mapWith(Number) })
    .from(users);
  return { ok: true, userCount: row?.userCount ?? 0 };
}

/** Transport wrapper. Holds no behavior of its own — see {@link checkHealth}. */
export const health = createServerFn({ method: "GET" }).handler(() =>
  checkHealth(),
);
