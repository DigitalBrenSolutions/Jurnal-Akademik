import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Klien Supabase untuk Server Component, Server Action, dan Route Handler.
 * Sesi dibaca/ditulis melalui cookie Next.js sehingga status login konsisten
 * antara server dan klien.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Dipanggil dari Server Component yang tidak boleh menulis cookie.
            // Aman diabaikan selama sesi disegarkan oleh middleware.
          }
        },
      },
    },
  );
}
