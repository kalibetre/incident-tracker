import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach } from "vitest";

import { createDb, migrateDb, setDb, type Db } from "~/db/client";

/**
 * Gives the calling test file its own real SQLite database, migrated to the
 * current schema and wiped between tests, and points the application's
 * `getDb()` at it so operations under test hit it directly.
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

/**
 * Empties every table and rewinds autoincrement counters. The table list comes
 * from the database itself, so a new table is reset without anyone remembering
 * to add it here.
 */
function resetDb(db: Db) {
  const tables = db.all<{ name: string }>(sql`
    SELECT name FROM sqlite_master
    WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '__drizzle%'
  `);

  // Deferring foreign keys lets us delete in any order within one transaction.
  db.run(sql`PRAGMA defer_foreign_keys = ON`);
  db.transaction((tx) => {
    for (const { name } of tables) {
      tx.run(sql.raw(`DELETE FROM "${name}"`));
    }
    tx.run(sql`DELETE FROM sqlite_sequence`);
  });
}
