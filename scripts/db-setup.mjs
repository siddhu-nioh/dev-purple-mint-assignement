// Creates the tables. Run with: npm run db:setup
// Optional: the app also does this by itself the first time it connects.
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("No DATABASE_URL found. Copy .env.example to .env.local and add your connection string first.");
  process.exit(1);
}
const sql = postgres(url, { prepare: false, max: 1, connect_timeout: 15, onnotice: () => {} });
try {
  await sql.unsafe(await readFile(new URL("../backend/schema.sql", import.meta.url), "utf8"));
  const [{ n }] = await sql`select count(*)::int as n from information_schema.tables where table_schema = current_schema() and table_name like 'app\_%'`;
  console.log(`Done. ${n} tables are ready. Demo data is added when the app first starts.`);
} catch (e) {
  console.error("Could not set up the database:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await sql.end();
}
