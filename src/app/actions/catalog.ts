"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/data/admin";
import { hasPermission, type Permission } from "@/lib/permissions";
import type { PricingType } from "@/types/catalog";

/**
 * Server Action pengelolaan katalog (portal admin).
 *
 * Seluruh penulisan katalog ke Supabase melalui modul ini. Otorisasi diperiksa
 * di server berdasarkan sesi staf, bukan sekadar menyembunyikan tombol di UI
 * (PRD 7.2) — dan tetap dibatasi policy RLS `is_staff()` pada database.
 */

export type CatalogActionResult = { ok: true } | { ok: false; error: string };
export type CreateServiceResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

const PRICING_TYPES: PricingType[] = [
  "fixed",
  "per_page",
  "per_word",
  "package",
  "custom_quote",
];

/** Memastikan pemanggil adalah staf aktif dengan permission tertentu. */
async function authorize(
  permission: Permission,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const staff = await getStaffSession();
  if (!staff) {
    return { ok: false, error: "Sesi tidak valid. Silakan masuk kembali." };
  }
  if (!hasPermission(staff.role, permission)) {
    return { ok: false, error: "Role Anda tidak memiliki izin untuk tindakan ini." };
  }
  return { ok: true };
}

/** Menyegarkan seluruh halaman yang menampilkan katalog. */
function revalidateCatalog() {
  revalidatePath("/admin/layanan");
  revalidatePath("/layanan");
  revalidatePath("/");
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

/** Mengubah nama menjadi slug URL yang aman. */
function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function uniqueServiceSlug(
  supabase: SupabaseClient,
  name: string,
): Promise<string> {
  const base = slugify(name) || "layanan";
  const { data, error } = await supabase
    .from("services")
    .select("slug")
    .like("slug", `${base}%`);
  if (error) throw error;

  const taken = new Set((data ?? []).map((row) => (row as { slug: string }).slug));
  if (!taken.has(base)) return base;

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

/** Menghasilkan kode layanan berikutnya, contoh: SVC-008. */
async function nextServiceCode(supabase: SupabaseClient): Promise<string> {
  const { data, error } = await supabase.from("services").select("code");
  if (error) throw error;

  let max = 0;
  for (const row of data ?? []) {
    const match = /^SVC-(\d+)$/.exec((row as { code: string }).code);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `SVC-${String(max + 1).padStart(3, "0")}`;
}

async function nextSortOrder(
  supabase: SupabaseClient,
  table: "services" | "service_packages",
  serviceId?: string,
): Promise<number> {
  let query = supabase
    .from(table)
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  if (serviceId) query = query.eq("service_id", serviceId);

  const { data, error } = await query;
  if (error) throw error;
  return ((data?.[0] as { sort_order: number } | undefined)?.sort_order ?? 0) + 1;
}

/* --------------------------------- Layanan --------------------------------- */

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
  const auth = await authorize("services.update");
  if (!auth.ok) return auth;

  if (!isNonNegativeInt(input.basePrice)) {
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

  revalidateCatalog();
  return { ok: true };
}

export interface CreateServiceInput {
  name: string;
  categoryId: string;
  pricingType: PricingType;
  basePrice: number;
  estimatedDuration: string;
  shortDescription: string;
  description: string;
  isFeatured: boolean;
  isPopular: boolean;
  isActive: boolean;
}

export async function createService(
  input: CreateServiceInput,
): Promise<CreateServiceResult> {
  const auth = await authorize("services.create");
  if (!auth.ok) return auth;

  const name = input.name.trim();
  if (name.length < 2) {
    return { ok: false, error: "Nama layanan minimal 2 karakter." };
  }
  if (!input.categoryId) {
    return { ok: false, error: "Kategori wajib dipilih." };
  }
  if (!PRICING_TYPES.includes(input.pricingType)) {
    return { ok: false, error: "Tipe harga tidak valid." };
  }
  if (!isNonNegativeInt(input.basePrice)) {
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
  try {
    const [code, slug, sortOrder] = await Promise.all([
      nextServiceCode(supabase),
      uniqueServiceSlug(supabase, name),
      nextSortOrder(supabase, "services"),
    ]);

    const { data, error } = await supabase
      .from("services")
      .insert({
        code,
        category_id: input.categoryId,
        name,
        slug,
        short_description: input.shortDescription.trim(),
        description: input.description.trim(),
        pricing_type: input.pricingType,
        base_price: input.pricingType === "custom_quote" ? 0 : input.basePrice,
        estimated_duration: estimatedDuration,
        is_featured: input.isFeatured,
        is_popular: input.isPopular,
        is_active: input.isActive,
        sort_order: sortOrder,
      })
      .select("id")
      .single();

    if (error) throw error;

    revalidateCatalog();
    return { ok: true, id: (data as { id: string }).id };
  } catch {
    return { ok: false, error: "Gagal menambah layanan. Silakan coba lagi." };
  }
}

export async function deleteService(id: string): Promise<CatalogActionResult> {
  const auth = await authorize("services.delete");
  if (!auth.ok) return auth;

  const supabase = await createClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) {
    return { ok: false, error: "Gagal menghapus layanan. Silakan coba lagi." };
  }

  revalidateCatalog();
  return { ok: true };
}

/* ---------------------------------- Paket ---------------------------------- */

export interface PackageInput {
  name: string;
  description: string;
  price: number;
  durationHours: number;
  features: string[];
  isActive: boolean;
}

export interface CreatePackageInput extends PackageInput {
  serviceId: string;
}

export interface UpdatePackageInput extends PackageInput {
  id: string;
}

function validatePackage(input: PackageInput): string | null {
  if (input.name.trim().length < 2) return "Nama paket minimal 2 karakter.";
  if (!isNonNegativeInt(input.price)) {
    return "Harga paket harus berupa angka bulat yang tidak negatif.";
  }
  if (!isNonNegativeInt(input.durationHours)) {
    return "Durasi paket harus berupa angka bulat jam.";
  }
  return null;
}

export async function createPackage(
  input: CreatePackageInput,
): Promise<CatalogActionResult> {
  const auth = await authorize("services.update");
  if (!auth.ok) return auth;

  const invalid = validatePackage(input);
  if (invalid) return { ok: false, error: invalid };

  const supabase = await createClient();
  const sortOrder = await nextSortOrder(supabase, "service_packages", input.serviceId);

  const { error } = await supabase.from("service_packages").insert({
    service_id: input.serviceId,
    name: input.name.trim(),
    description: input.description.trim(),
    price: input.price,
    duration_hours: input.durationHours,
    features: input.features,
    is_active: input.isActive,
    sort_order: sortOrder,
  });
  if (error) {
    return { ok: false, error: "Gagal menyimpan paket. Silakan coba lagi." };
  }

  revalidateCatalog();
  return { ok: true };
}

export async function updatePackage(
  input: UpdatePackageInput,
): Promise<CatalogActionResult> {
  const auth = await authorize("services.update");
  if (!auth.ok) return auth;

  const invalid = validatePackage(input);
  if (invalid) return { ok: false, error: invalid };

  const supabase = await createClient();
  const { error } = await supabase
    .from("service_packages")
    .update({
      name: input.name.trim(),
      description: input.description.trim(),
      price: input.price,
      duration_hours: input.durationHours,
      features: input.features,
      is_active: input.isActive,
    })
    .eq("id", input.id);
  if (error) {
    return { ok: false, error: "Gagal menyimpan paket. Silakan coba lagi." };
  }

  revalidateCatalog();
  return { ok: true };
}

export async function deletePackage(id: string): Promise<CatalogActionResult> {
  const auth = await authorize("services.delete");
  if (!auth.ok) return auth;

  const supabase = await createClient();
  const { error } = await supabase.from("service_packages").delete().eq("id", id);
  if (error) {
    return { ok: false, error: "Gagal menghapus paket. Silakan coba lagi." };
  }

  revalidateCatalog();
  return { ok: true };
}
