import type { CustomerProfile, NotificationItem } from "@/types/order";

/**
 * DATA MOCK — profil dan notifikasi pelanggan.
 *
 * Sesi pelanggan akan berasal dari lapisan autentikasi setelah backend terhubung
 * (PRD 14). Pada tahap ini, profil di bawah mewakili pelanggan yang sedang aktif.
 */
export const currentCustomer: CustomerProfile = {
  id: "cus-001",
  fullName: "Budi Santoso",
  email: "budi.santoso@example.com",
  phone: "081234567890",
  institution: "Universitas Contoh",
  createdAt: "2026-11-20T02:00:00.000Z",
  notifyEmail: true,
  notifyWhatsapp: true,
};

export const customerNotifications: NotificationItem[] = [
  {
    id: "ntf-0001",
    title: "Pembayaran terverifikasi",
    message: "Pembayaran QRIS untuk ORD-20261208-0001 telah terverifikasi.",
    type: "payment",
    referenceType: "payment",
    referenceId: "pay-0001",
    isRead: true,
    createdAt: "2026-12-08T03:40:00.000Z",
  },
  {
    id: "ntf-0002",
    title: "Pesanan selesai",
    message: "Hasil pemeriksaan untuk ORD-20261208-0001 telah tersedia dan dapat diunduh.",
    type: "order",
    referenceType: "order",
    referenceId: "ord-0001",
    isRead: false,
    createdAt: "2026-12-09T08:40:00.000Z",
  },
  {
    id: "ntf-0003",
    title: "Menunggu pembayaran",
    message: "Selesaikan pembayaran ORD-20261211-0003 sebelum batas waktu.",
    type: "payment",
    referenceType: "order",
    referenceId: "ord-0003",
    isRead: false,
    createdAt: "2026-12-11T01:20:20.000Z",
  },
  {
    id: "ntf-0004",
    title: "Bukti transfer diterima",
    message: "Bukti transfer ORD-20261211-0004 sedang diverifikasi tim keuangan.",
    type: "payment",
    referenceType: "order",
    referenceId: "ord-0004",
    isRead: false,
    createdAt: "2026-12-11T05:02:00.000Z",
  },
];

export function getCustomerNotifications(): NotificationItem[] {
  return [...customerNotifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getUnreadNotificationCount(): number {
  return customerNotifications.filter((notification) => !notification.isRead).length;
}
