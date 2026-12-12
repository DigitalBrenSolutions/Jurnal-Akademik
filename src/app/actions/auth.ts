"use server";

import { redirect } from "next/navigation";
import {
  authenticateStaff,
  clearCurrentStaff,
  setCurrentStaff,
} from "@/lib/data/admin";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

/**
 * Masuk portal admin pada tahap demo (PRD 14 — autentikasi backend belum
 * dihubungkan). Kredensial diverifikasi terhadap data staf mock, lalu id staf
 * disimpan pada cookie sesi agar dashboard memakai role yang sesuai.
 */
export async function loginAction(
  values: LoginValues,
): Promise<{ error: string } | undefined> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Data masuk tidak valid." };
  }

  const staff = authenticateStaff(parsed.data.email, parsed.data.password);
  if (!staff) {
    return { error: "Email atau kata sandi demo tidak cocok." };
  }

  await setCurrentStaff(staff.id);
  redirect("/admin");
}

/** Mengakhiri sesi lalu kembali ke halaman masuk. */
export async function logoutAction(): Promise<void> {
  await clearCurrentStaff();
  redirect("/login");
}
