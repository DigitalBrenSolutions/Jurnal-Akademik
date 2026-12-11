import type { Order } from "@/types/order";
import type { TrackingRecord } from "@/types/tracking";
import { getOrderById } from "@/lib/data/orders";

/**
 * DATA MOCK — tautan aman pelacakan pesanan tamu.
 *
 * PRD 26 poin 6 melarang data dummy menggantikan fitur produksi. Daftar di bawah
 * ini hanya menyalurkan struktur UI alur tamu; pada produksi token dibuat dan
 * divalidasi oleh backend, lalu dikirim ke email/WhatsApp pelanggan saat pesanan
 * dibuat, pembayaran diterima, dan pesanan selesai.
 *
 * Nilai token bersifat statis agar tampilan deterministik antar render.
 */

export const trackingRecords: TrackingRecord[] = [
  {
    token: "TRK-7F2A-9C41",
    orderId: "ord-0003",
    contact: {
      fullName: "Anisa Rahmawati",
      email: "anisa.rahmawati@example.com",
      phone: "081298765432",
      institution: "Universitas Contoh",
    },
    createdAt: "2026-12-11T01:20:30.000Z",
    expiresAt: "2027-01-10T01:20:30.000Z",
  },
  {
    token: "TRK-3B8D-5E60",
    orderId: "ord-0004",
    contact: {
      fullName: "Rizky Pratama",
      email: "rizky.pratama@example.com",
      phone: "081377665544",
    },
    createdAt: "2026-12-11T04:45:40.000Z",
    expiresAt: "2027-01-10T04:45:40.000Z",
  },
  {
    token: "TRK-1C4F-7A92",
    orderId: "ord-0001",
    contact: {
      fullName: "Dewi Lestari",
      email: "dewi.lestari@example.com",
      phone: "081255443322",
      institution: "Politeknik Contoh",
    },
    createdAt: "2026-12-08T03:15:10.000Z",
    expiresAt: "2027-01-07T03:15:10.000Z",
  },
];

export function getTrackingRecords(): TrackingRecord[] {
  return [...trackingRecords];
}

/** Mencari tautan aman berdasarkan token URL (tidak peka huruf besar/kecil). */
export function getTrackingByToken(token: string): TrackingRecord | undefined {
  const normalized = token.trim().toUpperCase();
  return trackingRecords.find((record) => record.token.toUpperCase() === normalized);
}

export function getTrackingByOrderId(orderId: string): TrackingRecord | undefined {
  return trackingRecords.find((record) => record.orderId === orderId);
}

/** Pesanan yang direferensikan tautan aman, atau undefined bila token tidak dikenal. */
export function getOrderByTrackingToken(token: string): Order | undefined {
  const record = getTrackingByToken(token);
  return record ? getOrderById(record.orderId) : undefined;
}
