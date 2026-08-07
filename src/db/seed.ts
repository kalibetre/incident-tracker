import { createDb, migrateDb } from "./client";
import { databaseFile } from "./config";
import { seedAccounts, seedUsers } from "./seed-data";

const file = databaseFile();
const { db, sqlite } = createDb(file);
migrateDb(db);
await seedUsers(db);
sqlite.close();

console.log(`Seeded ${file}:`);
for (const account of seedAccounts) {
  console.log(`  ${account.role.padEnd(7)} ${account.email} / ${account.password}`);
}
