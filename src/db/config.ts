/**
 * Where the SQLite database lives. Tests point `DATABASE_URL` at a throwaway
 * file so they never touch the development database.
 */
export function databaseFile(): string {
  return process.env.DATABASE_URL ?? "./data/incident-tracker.db";
}

export const migrationsFolder = "./drizzle";
