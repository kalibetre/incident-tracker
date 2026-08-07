import { databaseFile } from "./config";
import { createDb, migrateDb } from "./client";

const file = databaseFile();
console.log(`Opening ${file}`);

const { db, sqlite } = createDb(file);

try {
  console.log("Running migrations...");
  migrateDb(db);
  console.log(`Migrated ${file}`);
} catch (error) {
  console.error(`Migration failed for ${file}`);
  console.error(error);
  process.exitCode = 1;
} finally {
  sqlite.close();
}
