"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/data/admin";
import { hasPermission } from "@/lib/permissions";

/**
 * Server Action pengelolaan katalog (portal admin).
 *
 * Menulis perubahan layanan ke Supabase. Otorisasi diperiksa di server
 * berdasarkan sesi staf, bukan sekadar menyembunyikan tombol di UI (PRD 7.2).
 */

export type CatalogActionResult = { ok: true } | { ok: false; error: string };

export interface UpdateServiceInput {
  id: string;
  /** Harga dasar dalam rupiah (integer). */
  basePrice: number;
  estimatedDuration: string;
  isActive: boolean;
}

export async function updateService(
  input: UpdateServiceInput,
): Promise<CatalogActionResult> {
  const staff = await getStaffSession();
  if (!staff) {
    return { ok: false, error: "Sesi tidak valid. Silakan masuk kembali." };
  }
  if (!hasPermission(staff.role, "services.update")) {
    return { ok: false, error: "Role Anda tidak memiliki izin mengubah layanan." };
  }

  if (!Number.isInteger(input.basePrice) || input.basePrice < 0) {
    return {
      ok: false,
      error: "Harga dasar harus berupa angka bulat yang tidak negatif.",
    };
  }

  const estimatedDuration = input.estimatedDuration.trim();
  if (estimatedDuration.length === 0) {
    return { ok: false, error: "Estimasi pengerjaan wajib diisi." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .update({
      base_price: input.basePrice,
      estimated_duration: estimatedDuration,
      is_active: input.isActive,
    })
    .eq("id", input.id);

  if (error) {
    return { ok: false, error: "Gagal menyimpan perubahan. Silakan coba lagi." };
  }

  revalidatePath("/admin/layanan");
  revalidatePath("/layanan");
  revalidatePath("/");

  return { ok: true };
}
