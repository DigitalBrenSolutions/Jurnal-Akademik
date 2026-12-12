"use server";

import { getServices } from "@/lib/data/catalog";
import type { PricingType } from "@/types/catalog";

/**
 * Kalkulasi harga di sisi server (PRD 5.3 dan 18.2 AC-010).
 *
 * Harga tidak pernah dihitung di klien. Fungsi ini membaca katalog pada server
 * sehingga nominal final pada tahap pemesanan selalu mengikuti data katalog.
 */
export interface PriceRequest {
  slug: string;
  packageId?: string;
  quantity?: number;
}

export type PriceResult =
  | {
      ok: true;
      serviceName: string;
      packageName: string;
      unitPrice: number;
      quantity: number;
      subtotal: number;
      pricingType: PricingType;
      isQuotation: boolean;
    }
  | { ok: false; error: string };

const QUANTITY_BASED: PricingType[] = ["per_page", "per_word"];

export async function calculateOrderPrice(request: PriceRequest): Promise<PriceResult> {
  const services = await getServices();
  const service = services.find((item) => item.slug === request.slug);

  if (!service || !service.isActive) {
    return { ok: false, error: "Layanan tidak ditemukan atau sedang tidak aktif." };
  }

  const activePackages = service.packages.filter((pkg) => pkg.isActive);
  const selectedPackage = activePackages.find((pkg) => pkg.id === request.packageId);

  if (activePackages.length > 0 && !selectedPackage) {
    return { ok: false, error: "Paket layanan tidak valid." };
  }

  const isQuantityBased = QUANTITY_BASED.includes(service.pricingType);
  const quantity = isQuantityBased ? (request.quantity ?? 0) : 1;

  if (isQuantityBased && (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000)) {
    return { ok: false, error: "Jumlah halaman atau kata tidak valid." };
  }

  const unitPrice = selectedPackage ? selectedPackage.price : service.basePrice;
  const packageName = selectedPackage
    ? selectedPackage.name
    : service.pricingType === "custom_quote"
      ? "Penawaran khusus"
      : service.name;

  return {
    ok: true,
    serviceName: service.name,
    packageName,
    unitPrice,
    quantity,
    subtotal: unitPrice * quantity,
    pricingType: service.pricingType,
    isQuotation: service.pricingType === "custom_quote",
  };
}
