import { createBrowserClient } from "@supabase/ssr";

/**
 * Klien Supabase untuk komponen klien (browser).
 * Memakai anon key publik; keamanan data dijaga oleh RLS di sisi Supabase.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
