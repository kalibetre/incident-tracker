export const defaultDatabaseFile = "./data/incident-tracker.db";

export const migrationsFolder = "./drizzle";

/**
 * Where the SQLite database lives. Tests point `DATABASE_URL` at a throwaway
 * file — or, more usually, go through `useTestDb()`, which swaps the handle
 * directly.
 */
export function databaseFile(): string {
  return process.env.DATABASE_URL ?? defaultDatabaseFile;
}
