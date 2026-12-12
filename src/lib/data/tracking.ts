import type { TrackingRecord } from "@/types/tracking";

/**
 * DATA MOCK — kontak pemesan untuk halaman lacak pesanan.
 *
 * PRD 26 poin 6 melarang data dummy menggantikan fitur produksi. Daftar di bawah
 * ini hanya menyalurkan struktur UI halaman lacak; pada produksi kontak pemesan
 * diambil dari data pesanan nyata di database.
 */

export const trackingRecords: TrackingRecord[] = [
  {
    orderId: "ord-0003",
    contact: {
      fullName: "Anisa Rahmawati",
      email: "anisa.rahmawati@example.com",
      phone: "081298765432",
      institution: "Universitas Contoh",
    },
  },
  {
    orderId: "ord-0004",
    contact: {
      fullName: "Rizky Pratama",
      email: "rizky.pratama@example.com",
      phone: "081377665544",
    },
  },
  {
    orderId: "ord-0001",
    contact: {
      fullName: "Dewi Lestari",
      email: "dewi.lestari@example.com",
      phone: "081255443322",
      institution: "Politeknik Contoh",
    },
  },
];

/** Kontak pemesan berdasarkan id pesanan. */
export function getTrackingByOrderId(orderId: string): TrackingRecord | undefined {
  return trackingRecords.find((record) => record.orderId === orderId);
}
