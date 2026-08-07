import { databaseFile } from "./config";
import { createDb, migrateDb } from "./client";

const file = databaseFile();
const { db, sqlite } = createDb(file);
migrateDb(db);
sqlite.close();
console.log(`Migrated ${file}`);
