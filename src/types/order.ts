/**
 * Tipe data pesanan, pembayaran, dokumen, dan pelanggan.
 *
 * Struktur ini mencerminkan tabel `orders`, `order_items`, `order_status_logs`,
 * `order_notes`, `documents`, `payments`, `invoices`, dan `notifications` pada PRD
 * bagian 8.3–8.6, sehingga penggantian sumber data mock menjadi Supabase tidak
 * mengubah komponen UI.
 *
 * Catatan skema:
 * - Nominal disimpan sebagai integer rupiah (BIGINT), bukan floating point.
 * - Nama layanan dan paket pada item pesanan adalah snapshot saat pemesanan.
 * - Waktu disimpan UTC (ISO string), ditampilkan dalam zona Asia/Jakarta.
 */

/** Status pesanan sesuai PRD 11.2 (aturan perubahan status). */
export type OrderStatus =
  | "pending"
  | "waiting_payment"
  | "payment_verification"
  | "paid"
  | "rejected"
  | "queued"
  | "in_progress"
  | "revision"
  | "completed"
  | "cancelled";

export interface OrderItem {
  id: string;
  orderId: string;
  serviceId: string;
  packageId: string;
  /** Snapshot nama layanan saat pesanan dibuat. */
  serviceName: string;
  /** Snapshot nama paket saat pesanan dibuat. */
  packageName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderStatusLog {
  id: string;
  orderId: string;
  oldStatus: OrderStatus | null;
  newStatus: OrderStatus;
  changedBy: string;
  customerVisible: boolean;
  notes?: string;
  createdAt: string;
}

export interface OrderNote {
  id: string;
  orderId: string;
  authorName: string;
  note: string;
  visibility: "internal" | "customer";
  createdAt: string;
}

export type DocumentType =
  | "customer_input"
  | "working_file"
  | "final_result"
  | "supporting_document";

export const documentTypeLabel: Record<DocumentType, string> = {
  customer_input: "Dokumen masukan",
  working_file: "Berkas kerja",
  final_result: "Hasil akhir",
  supporting_document: "Dokumen pendukung",
};

export interface DocumentRecord {
  id: string;
  orderId: string;
  documentType: DocumentType;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  version: number;
  /** Dokumen hanya dapat diunduh pelanggan bila berstatus customer. */
  visibility: "customer" | "internal";
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  customerNotes?: string;
  deadlineAt: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  /** Staf yang ditugaskan mengerjakan pesanan (PRD 6.2 — penugasan staf). */
  assignedStaffId?: string;
  items: OrderItem[];
  statusLogs: OrderStatusLog[];
  notes: OrderNote[];
  documents: DocumentRecord[];
}

export interface OrderStatusMeta {
  label: string;
  /** Varian badge yang dipakai pada UI. */
  variant: "neutral" | "primary" | "secondary" | "success" | "warning" | "danger" | "outline";
  description: string;
  /** Status yang masih membutuhkan tindakan pelanggan. */
  requiresCustomerAction: boolean;
}

export const orderStatusMeta: Record<OrderStatus, OrderStatusMeta> = {
  pending: {
    label: "Menunggu",
    variant: "neutral",
    description: "Pesanan baru dibuat dan menunggu diproses sistem.",
    requiresCustomerAction: false,
  },
  waiting_payment: {
    label: "Menunggu Pembayaran",
    variant: "warning",
    description: "Selesaikan pembayaran agar pesanan dapat dikerjakan.",
    requiresCustomerAction: true,
  },
  payment_verification: {
    label: "Verifikasi Pembayaran",
    variant: "warning",
    description: "Pembayaran sedang diverifikasi oleh tim keuangan.",
    requiresCustomerAction: false,
  },
  paid: {
    label: "Dibayar",
    variant: "success",
    description: "Pembayaran telah terverifikasi.",
    requiresCustomerAction: false,
  },
  rejected: {
    label: "Pembayaran Ditolak",
    variant: "danger",
    description: "Pembayaran ditolak. Silakan hubungi tim dukungan.",
    requiresCustomerAction: true,
  },
  queued: {
    label: "Dalam Antrean",
    variant: "secondary",
    description: "Pesanan menunggu diambil oleh staf pengerjaan.",
    requiresCustomerAction: false,
  },
  in_progress: {
    label: "Sedang Dikerjakan",
    variant: "secondary",
    description: "Pesanan sedang dalam pengerjaan.",
    requiresCustomerAction: false,
  },
  revision: {
    label: "Revisi",
    variant: "warning",
    description: "Pesanan sedang melalui proses revisi.",
    requiresCustomerAction: false,
  },
  completed: {
    label: "Selesai",
    variant: "success",
    description: "Pesanan telah selesai dan hasil telah dikirimkan.",
    requiresCustomerAction: false,
  },
  cancelled: {
    label: "Dibatalkan",
    variant: "danger",
    description: "Pesanan dibatalkan.",
    requiresCustomerAction: false,
  },
};

/** Urutan tahapan utama yang ditampilkan pada timeline pesanan. */
export const orderTimelineSteps: OrderStatus[] = [
  "pending",
  "waiting_payment",
  "paid",
  "queued",
  "in_progress",
  "completed",
];

/* ---------------------------------- Pembayaran --------------------------------- */

export type PaymentStatus =
  | "pending"
  | "waiting_payment"
  | "verification"
  | "paid"
  | "rejected"
  | "expired"
  | "refunded";

export type PaymentMethodType = "qris" | "bank_transfer";

export interface BankAccount {
  bank: string;
  accountNumber: string;
  accountName: string;
}

export interface Payment {
  id: string;
  orderId: string;
  paymentNumber: string;
  provider: string;
  providerReference?: string;
  paymentMethod: PaymentMethodType;
  amount: number;
  status: PaymentStatus;
  /** QR dibuat oleh payment gateway; pada tahap mock belum tersedia. */
  qrCodeUrl?: string;
  expiresAt?: string;
  paidAt?: string;
  createdAt: string;
  /** Instruksi transfer manual, tersedia bila metode bank_transfer. */
  bankAccount?: BankAccount;
  /** Bukti transfer yang diunggah pelanggan untuk verifikasi finance. */
  proofUploaded?: boolean;
}

export interface Invoice {
  id: string;
  orderId: string;
  paymentId: string;
  invoiceNumber: string;
  amount: number;
  issuedAt: string;
  dueAt: string;
  status: "unpaid" | "paid" | "void";
}

export const paymentStatusMeta: Record<
  PaymentStatus,
  { label: string; variant: OrderStatusMeta["variant"] }
> = {
  pending: { label: "Menunggu", variant: "neutral" },
  waiting_payment: { label: "Menunggu Pembayaran", variant: "warning" },
  verification: { label: "Verifikasi", variant: "warning" },
  paid: { label: "Dibayar", variant: "success" },
  rejected: { label: "Ditolak", variant: "danger" },
  expired: { label: "Kedaluwarsa", variant: "neutral" },
  refunded: { label: "Dana Dikembalikan", variant: "outline" },
};

export const paymentMethodLabel: Record<PaymentMethodType, string> = {
  qris: "QRIS",
  bank_transfer: "Transfer Bank",
};

/* ---------------------------------- Notifikasi --------------------------------- */

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  referenceType?: "order" | "payment";
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

/* ---------------------------------- Pelanggan --------------------------------- */

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  institution?: string;
  createdAt: string;
  notifyEmail: boolean;
  notifyWhatsapp: boolean;
}
