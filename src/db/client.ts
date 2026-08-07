import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import { databaseFile, migrationsFolder } from "./config";
import * as schema from "./schema";

export type Db = ReturnType<typeof createDb>["db"];

/**
 * Opens a SQLite database and returns a Drizzle handle plus the raw connection
 * (needed to close the file — tests open and discard many of these).
 */
export function createDb(file: string) {
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return { db: drizzle(sqlite, { schema }), sqlite };
}

/** Brings a database up to the latest schema. Safe to run repeatedly. */
export function migrateDb(db: Db) {
  migrate(db, { migrationsFolder });
}

let cached: Db | undefined;

/**
 * The application's database, opened lazily from `DATABASE_URL`. Server
 * functions go through this; tests swap it via {@link setDb}.
 */
export function getDb(): Db {
  if (!cached) cached = createDb(databaseFile()).db;
  return cached;
}

/** Points {@link getDb} at a different database. Test-harness use only. */
export function setDb(db: Db | undefined) {
  cached = db;
}
