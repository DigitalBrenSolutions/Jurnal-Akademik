import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type {
  PricingType,
  Service,
  ServiceCategory,
  ServiceFaq,
  ServicePackage,
} from "@/types/catalog";

/**
 * Pembacaan katalog dari Supabase (tabel `service_categories`, `services`,
 * `service_packages`).
 *
 * Dua mode akses:
 * - Publik (tanpa sesi): memakai kunci anon sehingga RLS hanya mengembalikan
 *   baris aktif. Dipakai halaman publik.
 * - Staf (dengan sesi cookie): memakai klien server sehingga RLS `is_staff()`
 *   mengizinkan baris nonaktif. Dipakai portal admin.
 */

interface ServiceCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

interface ServiceRow {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  pricing_type: PricingType;
  base_price: number;
  estimated_duration: string;
  benefits: string[] | null;
  limitations: string[] | null;
  requirements: string[] | null;
  faqs: ServiceFaq[] | null;
  is_featured: boolean;
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
}

interface ServicePackageRow {
  id: string;
  service_id: string;
  name: string;
  description: string;
  price: number;
  duration_hours: number;
  features: string[] | null;
  is_active: boolean;
  sort_order: number;
}

/** Klien tanpa cookie untuk pembacaan publik (RLS anon). */
function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

function toCategory(row: ServiceCategoryRow): ServiceCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function toPackage(row: ServicePackageRow): ServicePackage {
  return {
    id: row.id,
    serviceId: row.service_id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    durationHours: row.duration_hours,
    features: row.features ?? [],
    isActive: row.is_active,
  };
}

function toService(row: ServiceRow, packages: ServicePackage[]): Service {
  return {
    id: row.id,
    categoryId: row.category_id ?? "",
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    pricingType: row.pricing_type,
    basePrice: Number(row.base_price),
    estimatedDuration: row.estimated_duration,
    benefits: row.benefits ?? [],
    limitations: row.limitations ?? [],
    requirements: row.requirements ?? [],
    faqs: row.faqs ?? [],
    packages,
    isFeatured: row.is_featured,
    isPopular: row.is_popular,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

async function fetchCatalog(
  supabase: SupabaseClient,
): Promise<{ categories: ServiceCategory[]; services: Service[] }> {
  const [categoriesResult, servicesResult, packagesResult] = await Promise.all([
    supabase.from("service_categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("services").select("*").order("sort_order", { ascending: true }),
    supabase.from("service_packages").select("*").order("sort_order", { ascending: true }),
  ]);

  if (categoriesResult.error) throw categoriesResult.error;
  if (servicesResult.error) throw servicesResult.error;
  if (packagesResult.error) throw packagesResult.error;

  const packagesByService = new Map<string, ServicePackage[]>();
  for (const row of (packagesResult.data ?? []) as ServicePackageRow[]) {
    const list = packagesByService.get(row.service_id) ?? [];
    list.push(toPackage(row));
    packagesByService.set(row.service_id, list);
  }

  const services = ((servicesResult.data ?? []) as ServiceRow[]).map((row) =>
    toService(row, packagesByService.get(row.id) ?? []),
  );

  const categories = ((categoriesResult.data ?? []) as ServiceCategoryRow[]).map(toCategory);

  return { categories, services };
}

/**
 * Mengambil katalog. `includeInactive` memakai sesi staf sehingga baris
 * nonaktif ikut terbaca (portal admin).
 */
export async function getCatalog({
  includeInactive = false,
}: { includeInactive?: boolean } = {}): Promise<{
  categories: ServiceCategory[];
  services: Service[];
}> {
  const supabase = includeInactive ? await createClient() : createPublicClient();
  const { categories, services } = await fetchCatalog(supabase);

  if (includeInactive) {
    return { categories, services };
  }

  return {
    categories: categories.filter((category) => category.isActive),
    services: services.filter((service) => service.isActive),
  };
}

export async function getServices({
  includeInactive = false,
}: { includeInactive?: boolean } = {}): Promise<Service[]> {
  const { services } = await getCatalog({ includeInactive });
  return services;
}

export async function getServiceCategories({
  includeInactive = false,
}: { includeInactive?: boolean } = {}): Promise<ServiceCategory[]> {
  const { categories } = await getCatalog({ includeInactive });
  return categories;
}
