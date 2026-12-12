import type { Service, ServicePackage } from "@/types/catalog";

/**
 * Helper katalog yang murni (tanpa akses database) sehingga aman dipakai pada
 * Client Component. Sumber data katalog diambil dari Supabase melalui
 * `@/lib/data/catalog` pada Server Component.
 */

export function getServicePackages(service: Service): ServicePackage[] {
  return service.packages.filter((pkg) => pkg.isActive);
}

/** Harga terendah yang dapat ditampilkan pada kartu katalog. */
export function getStartingPrice(service: Service): number {
  const prices = getServicePackages(service)
    .map((pkg) => pkg.price)
    .filter((price) => price > 0);

  if (prices.length === 0) {
    return service.basePrice;
  }

  return Math.min(...prices);
}

/** Jumlah layanan katalog pada satu kategori. */
export function countServicesByCategory(
  services: Service[],
  categoryId: string,
): number {
  return services.filter((service) => service.categoryId === categoryId).length;
}
