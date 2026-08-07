import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach } from "vitest";

import { createDb, migrateDb, setDb, type Db } from "~/db/client";

/** Cleared between tests. Order matters — children before parents. */
const tablesToClear = ["incidents", "users"] as const;

/**
 * Gives the calling test file its own real SQLite database, migrated to the
 * current schema and wiped between tests, and points the application's
 * `getDb()` at it so server functions under test hit it directly.
 *
 * Call once at the top of a `describe` (or file); use the returned accessor to
 * reach the database for arranging fixtures.
 */
export function useTestDb(): () => Db {
  let dir: string;
  let handle: ReturnType<typeof createDb>;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "incident-tracker-test-"));
    handle = createDb(join(dir, "test.db"));
    migrateDb(handle.db);
    setDb(handle.db);
  });

  beforeEach(() => {
    resetDb(handle.db);
  });

  afterAll(() => {
    setDb(undefined);
    handle.sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  });

  return () => handle.db;
}

/** Empties every table and rewinds autoincrement counters. */
export function resetDb(db: Db) {
  for (const table of tablesToClear) {
    db.run(sql.raw(`DELETE FROM ${table}`));
  }
  db.run(sql`DELETE FROM sqlite_sequence`);
}
