/**
 * Tipe data portal admin dan staf.
 *
 * Struktur ini mencerminkan tabel `profiles`, `roles`, `permissions`,
 * `staff_assignments`, `audit_logs`, `notifications`, serta data agregasi pada
 * PRD bagian 6 (spesifikasi admin portal) dan 7 (role & permission), sehingga
 * penggantian sumber data mock menjadi Supabase tidak mengubah komponen UI.
 */

import type { Payment } from "@/types/order";

/** Role sesuai PRD 7.1. */
export type StaffRole =
  | "super_admin"
  | "admin"
  | "customer_service"
  | "finance"
  | "operator"
  | "customer";

export const staffRoleLabel: Record<StaffRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  customer_service: "Customer Service",
  finance: "Finance",
  operator: "Operator",
  customer: "Customer",
};

/** Role yang dapat mengakses portal admin/staf. */
export const staffRoles: StaffRole[] = [
  "super_admin",
  "admin",
  "customer_service",
  "finance",
  "operator",
];

export interface StaffMember {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: string;
  /** Pekerjaan yang sedang ditangani (PRD 6.7 — statistik performa). */
  activeAssignments: number;
  completedAssignments: number;
  /** Rasio pekerjaan selesai tepat waktu (0–1). */
  onTimeRate: number;
}

export type CustomerAccountStatus = "active" | "suspended" | "pending";

export const customerAccountStatusMeta: Record<
  CustomerAccountStatus,
  { label: string; variant: "success" | "warning" | "danger" | "neutral" }
> = {
  active: { label: "Aktif", variant: "success" },
  suspended: { label: "Ditangguhkan", variant: "danger" },
  pending: { label: "Menunggu Verifikasi", variant: "warning" },
};

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  institution?: string;
  status: CustomerAccountStatus;
  registeredAt: string;
  lastOrderAt?: string;
  ordersCount: number;
  totalSpent: number;
}

/** Catatan pelayanan internal tentang pelanggan (PRD 6.5). */
export interface CustomerNote {
  id: string;
  customerId: string;
  authorName: string;
  note: string;
  createdAt: string;
}

/** Riwayat callback payment gateway (PRD 6.4). */
export interface GatewayCallback {
  id: string;
  paymentId: string;
  event: string;
  status: "received" | "processed" | "failed";
  payloadSummary: string;
  signatureValid: boolean;
  receivedAt: string;
}

export interface AdminActivityItem {
  id: string;
  actorName: string;
  action: string;
  target: string;
  createdAt: string;
}

/** Jenis notifikasi admin sesuai PRD 6.9. */
export type AdminNotificationCategory =
  | "new_order"
  | "payment_received"
  | "payment_failed"
  | "deadline_soon"
  | "needs_action"
  | "new_assignment"
  | "work_completed";

export const adminNotificationCategoryLabel: Record<
  AdminNotificationCategory,
  string
> = {
  new_order: "Pesanan masuk",
  payment_received: "Pembayaran diterima",
  payment_failed: "Pembayaran gagal",
  deadline_soon: "Deadline mendekat",
  needs_action: "Membutuhkan tindakan",
  new_assignment: "Penugasan baru",
  work_completed: "Pekerjaan selesai",
};

export interface AdminNotificationItem {
  id: string;
  category: AdminNotificationCategory;
  title: string;
  message: string;
  isRead: boolean;
  href?: string;
  createdAt: string;
}

/** Aksi yang dicatat pada audit log (PRD 6.11). */
export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: StaffRole;
  /** Nama aksi teknis, contoh: `orders.change_status`. */
  action: string;
  description: string;
  referenceType?: string;
  referenceId?: string;
  ipAddress: string;
  createdAt: string;
}

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  newOrders: number;
  processing: number;
  completed: number;
  pendingPayments: number;
}

export interface SeriesPoint {
  label: string;
  value: number;
}

export type ReportRangeKey = "today" | "7d" | "30d" | "month" | "year" | "custom";

export const reportRangeLabel: Record<ReportRangeKey, string> = {
  today: "Hari ini",
  "7d": "7 hari terakhir",
  "30d": "30 hari terakhir",
  month: "Bulan berjalan",
  year: "Tahun berjalan",
  custom: "Rentang khusus",
};

export interface ReportServiceRow {
  serviceName: string;
  orders: number;
  revenue: number;
}

export interface ReportStaffRow {
  staffId: string;
  staffName: string;
  completed: number;
  active: number;
  onTimeRate: number;
}

export interface ReportCustomerRow {
  customerId: string;
  customerName: string;
  orders: number;
  totalSpent: number;
}

export interface ReportData {
  windowLabel: string;
  revenue: number;
  paymentsReceived: number;
  paymentsPending: number;
  refunds: number;
  ordersTotal: number;
  ordersCompleted: number;
  ordersCancelled: number;
  newCustomers: number;
  services: ReportServiceRow[];
  staff: ReportStaffRow[];
  customers: ReportCustomerRow[];
}

export type { Payment };
