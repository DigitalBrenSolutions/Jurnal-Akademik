import { createClient } from "@supabase/supabase-js";

/**
 * Klien Supabase tanpa cookie untuk pembacaan publik dan pemanggilan RPC yang
 * dibuka untuk role anon (katalog, lacak pesanan, dan pembuatan pesanan).
 *
 * Dipakai halaman publik dan server action alur tamu; sesi staf tidak diperlukan
 * dan RLS tetap berlaku sesuai policy.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
