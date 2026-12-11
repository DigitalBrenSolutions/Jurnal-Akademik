/**
 * Tipe data katalog layanan.
 *
 * Struktur ini mencerminkan tabel `service_categories`, `services`, dan
 * `service_packages` pada PRD bagian 8.2, sehingga penggantian sumber data dari
 * mock menjadi Supabase/PostgreSQL nantinya tidak mengubah komponen UI.
 *
 * Catatan skema database:
 * - Nominal harga disimpan sebagai integer rupiah (BIGINT), bukan floating point.
 * - Harga pada pesanan disalin sebagai snapshot (lihat PRD 8.2).
 */

export type PricingType =
  | "fixed"
  | "per_page"
  | "per_word"
  | "package"
  | "custom_quote";

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ServicePackage {
  id: string;
  serviceId: string;
  name: string;
  description: string;
  /** Harga dalam rupiah (integer). */
  price: number;
  durationHours: number;
  features: string[];
  isActive: boolean;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  /** Kode layanan, contoh: SVC-001. */
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  pricingType: PricingType;
  /** Harga dasar dalam rupiah (integer). */
  basePrice: number;
  /** Estimasi pengerjaan yang ditampilkan ke pelanggan. */
  estimatedDuration: string;
  /** Manfaat layanan. */
  benefits: string[];
  /** Batasan layanan. */
  limitations: string[];
  /** Persyaratan yang harus dipenuhi pelanggan. */
  requirements: string[];
  faqs: ServiceFaq[];
  packages: ServicePackage[];
  isFeatured: boolean;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

/** Label harga yang ramah dibaca untuk tipe harga tertentu. */
export const pricingTypeLabel: Record<PricingType, string> = {
  fixed: "Harga tetap",
  per_page: "Per halaman",
  per_word: "Per kata",
  package: "Paket",
  custom_quote: "Penawaran khusus",
};
