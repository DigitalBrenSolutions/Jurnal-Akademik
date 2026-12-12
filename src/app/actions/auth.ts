"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

/**
 * Masuk portal staf memakai Supabase Auth (PRD 14). Setelah kredensial valid,
 * akun diverifikasi terdaftar sebagai staf aktif sebelum diarahkan ke dasbor.
 */
export async function loginAction(
  values: LoginValues,
): Promise<{ error: string } | undefined> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Data masuk tidak valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.trim().toLowerCase(),
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "Email atau kata sandi tidak cocok." };
  }

  const { data: staff } = await supabase
    .from("staff")
    .select("id")
    .eq("user_id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!staff) {
    await supabase.auth.signOut();
    return { error: "Akun ini tidak memiliki akses ke portal staf." };
  }

  redirect("/admin");
}

/** Mengakhiri sesi Supabase lalu kembali ke halaman masuk. */
export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
