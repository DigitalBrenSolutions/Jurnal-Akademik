import { readFileSync } from "node:fs";
import { Client } from "pg";

/**
 * Membuat akun staf (super admin) pada Supabase.
 *
 * Membuat user pada `auth.users` + `auth.identities` (agar bisa login memakai
 * email & kata sandi), lalu menautkan baris `public.staff` dengan role
 * `super_admin`. Memakai koneksi Postgres langsung (SUPABASE_DB_URL), sehingga
 * TIDAK memerlukan SUPABASE_SERVICE_ROLE_KEY.
 *
 * Pemakaian:
 *   node scripts/db-create-admin.mjs <email> <password> [nama-lengkap]
 *
 * Idempoten: menjalankan ulang akan memperbarui kata sandi dan data staf.
 */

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

const [emailArg, passwordArg, nameArg] = process.argv.slice(2);
const email = emailArg?.trim();
const password = passwordArg;
const fullName = nameArg?.trim() || "Super Admin";

if (!email || !password) {
  console.error(
    "Pemakaian: node scripts/db-create-admin.mjs <email> <password> [nama-lengkap]",
  );
  process.exit(1);
}
if (password.length < 8) {
  console.error("Kata sandi minimal 8 karakter.");
  process.exit(1);
}

const env = loadEnv();
const client = new Client({
  connectionString: env.SUPABASE_DB_URL,
  ssl: { rejectUnauthorized: false },
});

/** Daftar kolom sebuah tabel beserta tipe datanya. */
async function columns(schema, table) {
  const { rows } = await client.query(
    `select column_name, data_type
       from information_schema.columns
      where table_schema = $1 and table_name = $2`,
    [schema, table],
  );
  return new Map(rows.map((row) => [row.column_name, row.data_type]));
}

/** Menemukan skema tempat pgcrypto (fungsi crypt/gen_salt) dipasang. */
async function findCryptoSchema() {
  const detect = async () => {
    const { rows } = await client.query(
      `select n.nspname as schema
         from pg_proc p
         join pg_namespace n on n.oid = p.pronamespace
        where p.proname = 'gen_salt'
        limit 1`,
    );
    return rows[0]?.schema ?? null;
  };

  let schema = await detect();
  if (!schema) {
    await client.query("create extension if not exists pgcrypto");
    schema = await detect();
  }
  if (!schema) {
    throw new Error("Fungsi pgcrypto (crypt/gen_salt) tidak tersedia.");
  }
  return schema;
}

try {
  await client.connect();
  await client.query("begin");

  const userCols = await columns("auth", "users");
  const identityCols = await columns("auth", "identities");
  const crypto = await findCryptoSchema();

  const existing = await client.query(
    "select id from auth.users where email = $1",
    [email],
  );

  let userId;
  let mode;

  if (existing.rows.length > 0) {
    userId = existing.rows[0].id;
    mode = "diperbarui";
    await client.query(
      `update auth.users
          set encrypted_password = ${crypto}.crypt($2, ${crypto}.gen_salt('bf')),
              email_confirmed_at = coalesce(email_confirmed_at, now()),
              confirmation_token = coalesce(confirmation_token, ''),
              recovery_token = coalesce(recovery_token, ''),
              email_change_token_new = coalesce(email_change_token_new, ''),
              email_change = coalesce(email_change, ''),
              email_change_token_current = coalesce(email_change_token_current, ''),
              reauthentication_token = coalesce(reauthentication_token, ''),
              phone_change = coalesce(phone_change, ''),
              phone_change_token = coalesce(phone_change_token, ''),
              updated_at = now()
        where id = $1`,
      [userId, password],
    );
  } else {
    mode = "dibuat";
    const { rows } = await client.query("select gen_random_uuid() as id");
    userId = rows[0].id;

    const params = [];
    const names = [];
    const exprs = [];
    const add = (value) => {
      params.push(value);
      return `$${params.length}`;
    };
    const set = (col, expr) => {
      if (!userCols.has(col)) return;
      names.push(`"${col}"`);
      exprs.push(expr);
    };

    set("id", add(userId));
    set("instance_id", add("00000000-0000-0000-0000-000000000000"));
    set("aud", add("authenticated"));
    set("role", add("authenticated"));
    set("email", add(email));
    set(
      "encrypted_password",
      `${crypto}.crypt(${add(password)}, ${crypto}.gen_salt('bf'))`,
    );
    set("email_confirmed_at", "now()");
    set(
      "raw_app_meta_data",
      `${add(JSON.stringify({ provider: "email", providers: ["email"] }))}::jsonb`,
    );
    set(
      "raw_user_meta_data",
      `${add(JSON.stringify({ full_name: fullName }))}::jsonb`,
    );
    set("created_at", "now()");
    set("updated_at", "now()");

    // Kolom token wajib berupa string kosong, bukan NULL. Model GoTrue memakai
    // field string non-pointer, sehingga nilai NULL membuat login gagal dengan
    // "Database error querying schema".
    for (const tokenCol of [
      "confirmation_token",
      "recovery_token",
      "email_change_token_new",
      "email_change",
      "email_change_token_current",
      "reauthentication_token",
      "phone_change",
      "phone_change_token",
    ]) {
      set(tokenCol, add(""));
    }

    await client.query(
      `insert into auth.users (${names.join(", ")}) values (${exprs.join(", ")})`,
      params,
    );
  }

  // Identitas provider "email" diperlukan agar login email/kata sandi bekerja.
  const identity = await client.query(
    "select 1 from auth.identities where user_id = $1 and provider = 'email'",
    [userId],
  );

  if (identity.rows.length === 0) {
    const params = [];
    const names = [];
    const exprs = [];
    const add = (value) => {
      params.push(value);
      return `$${params.length}`;
    };
    const set = (col, expr) => {
      if (!identityCols.has(col)) return;
      names.push(`"${col}"`);
      exprs.push(expr);
    };

    if (identityCols.has("id")) {
      const type = identityCols.get("id");
      set("id", type === "uuid" ? "gen_random_uuid()" : add(userId));
    }
    set("user_id", add(userId));
    set("provider", add("email"));
    if (identityCols.has("provider_id")) set("provider_id", add(userId));
    set(
      "identity_data",
      `${add(
        JSON.stringify({ sub: userId, email, email_verified: true }),
      )}::jsonb`,
    );
    if (identityCols.has("last_sign_in_at")) set("last_sign_in_at", "now()");
    set("created_at", "now()");
    set("updated_at", "now()");

    await client.query(
      `insert into auth.identities (${names.join(", ")}) values (${exprs.join(", ")})`,
      params,
    );
  }

  // Baris staf yang ditautkan ke user Auth.
  await client.query(
    `insert into public.staff (user_id, full_name, email, role, is_active)
     values ($1, $2, $3, 'super_admin', true)
     on conflict (email) do update
       set user_id = excluded.user_id,
           full_name = excluded.full_name,
           role = 'super_admin',
           is_active = true`,
    [userId, fullName, email],
  );

  const verify = await client.query(
    `select (encrypted_password = ${crypto}.crypt($2, encrypted_password)) as password_ok
       from auth.users where id = $1`,
    [userId, password],
  );
  if (!verify.rows[0]?.password_ok) {
    throw new Error("Verifikasi kata sandi gagal setelah penyimpanan.");
  }

  const staff = await client.query(
    "select id, full_name, email, role, is_active from public.staff where email = $1",
    [email],
  );

  await client.query("commit");

  console.log(`OK    akun ${mode}: ${email}`);
  console.log(`      user_id : ${userId}`);
  console.log(`      staf    : ${JSON.stringify(staff.rows[0])}`);
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("ERROR:", error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
