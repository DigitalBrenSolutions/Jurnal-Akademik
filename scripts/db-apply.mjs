import { readFileSync, readdirSync } from "node:fs";
import { Client } from "pg";

/** Membaca variabel dari .env.local tanpa dependensi tambahan. */
function loadEnv() {
  const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  return Object.fromEntries(
    raw
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const idx = line.indexOf("=");
        return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
      }),
  );
}

const env = loadEnv();
const client = new Client({
  connectionString: env.SUPABASE_DB_URL,
  ssl: { rejectUnauthorized: false },
});

const migrationsDir = new URL("../supabase/migrations/", import.meta.url);

try {
  await client.connect();

  await client.query(`
    create table if not exists public.schema_migrations (
      version text primary key,
      applied_at timestamptz not null default now()
    );
  `);

  const applied = new Set(
    (await client.query("select version from public.schema_migrations")).rows.map(
      (row) => row.version,
    ),
  );

  const files = readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`SKIP  ${file} (sudah diterapkan)`);
      continue;
    }

    const sql = readFileSync(new URL(file, migrationsDir), "utf8");
    console.log(`APPLY ${file} ...`);
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into public.schema_migrations(version) values ($1)", [
        file,
      ]);
      await client.query("commit");
      console.log(`OK    ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw new Error(`Gagal menerapkan ${file}: ${error.message}`);
    }
  }

  const tables = await client.query(
    `select table_name from information_schema.tables
     where table_schema = 'public' order by table_name`,
  );
  console.log("\nTABEL PUBLIC:", tables.rows.map((r) => r.table_name).join(", "));
} catch (error) {
  console.error("ERROR:", error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
