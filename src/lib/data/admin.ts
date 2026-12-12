import { cookies } from "next/headers";
import type { Order, OrderStatus, Payment } from "@/types/order";
import type {
  AdminActivityItem,
  AdminNotificationItem,
  AdminStats,
  AuditLogEntry,
  CustomerAccount,
  CustomerNote,
  GatewayCallback,
  StaffMember,
} from "@/types/admin";
import { customerOrders } from "@/lib/data/orders";
import { customerPayments } from "@/lib/data/payments";

/**
 * DATA MOCK — portal admin dan staf.
 *
 * PRD 26 poin 5–6 melarang data dummy menggantikan fitur produksi dan melarang
 * tombol atau menu dekoratif. Data di bawah hanya menyalurkan struktur UI;
 * seluruh alur wajib dihubungkan ke Supabase dan dihitung dari data nyata
 * sebelum produksi (PRD 6.1: "Dashboard harus menggunakan data agregasi
 * database sebenarnya").
 *
 * Seluruh tanggal memakai UTC dan dipatok pada `mockNow` agar hasil agregasi
 * tidak berubah antar render.
 */

import { mockNow } from "@/lib/data/mock-time";

export { mockNow };

/* ------------------------------------ Staf ------------------------------------ */

export const staffMembers: StaffMember[] = [
  {
    id: "staf-001",
    fullName: "Rina Wijaya",
    email: "rina.wijaya@example.com",
    phone: "081200000001",
    role: "super_admin",
    isActive: true,
    createdAt: "2026-01-12T02:00:00.000Z",
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  },
  {
    id: "staf-002",
    fullName: "Andi Prasetyo",
    email: "andi.prasetyo@example.com",
    phone: "081200000002",
    role: "admin",
    isActive: true,
    createdAt: "2026-02-03T02:00:00.000Z",
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  },
  {
    id: "staf-003",
    fullName: "Maya Sari",
    email: "maya.sari@example.com",
    phone: "081200000003",
    role: "customer_service",
    isActive: true,
    createdAt: "2026-03-18T02:00:00.000Z",
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  },
  {
    id: "staf-004",
    fullName: "Dimas Nugroho",
    email: "dimas.nugroho@example.com",
    phone: "081200000004",
    role: "finance",
    isActive: true,
    createdAt: "2026-04-05T02:00:00.000Z",
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  },
  {
    id: "staf-005",
    fullName: "Yusuf Hidayat",
    email: "yusuf.hidayat@example.com",
    phone: "081200000005",
    role: "operator",
    isActive: true,
    createdAt: "2026-05-20T02:00:00.000Z",
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  },
  {
    id: "staf-006",
    fullName: "Lestari Anggraini",
    email: "lestari.anggraini@example.com",
    phone: "081200000006",
    role: "operator",
    isActive: false,
    createdAt: "2026-06-14T02:00:00.000Z",
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  },
];

/**
 * Kata sandi demo untuk seluruh akun staf (PRD 14 — autentikasi backend belum
 * dihubungkan). Setelah Supabase aktif, bagian ini digantikan sesi nyata.
 */
export const demoPassword = "demo1234";

/** Nama cookie penyimpan id staf yang sedang masuk. */
const SESSION_COOKIE = "pustakin_staff_id";

/** Staf bawaan bila belum ada sesi masuk. */
const defaultStaff: StaffMember = staffMembers[0];

/** Daftar akun demo aktif untuk ditampilkan pada halaman masuk. */
export const demoAccounts = staffMembers
  .filter((member) => member.isActive)
  .map((member) => ({
    name: member.fullName,
    email: member.email,
    role: member.role,
  }));

/** Memvalidasi kredensial demo lalu mengembalikan staf aktif yang cocok. */
export function authenticateStaff(email: string, password: string): StaffMember | null {
  if (password !== demoPassword) return null;

  const member = staffMembers.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
  );

  return member && member.isActive ? member : null;
}

/** Menyimpan sesi staf yang baru masuk ke cookie. */
export async function setCurrentStaff(staffId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, staffId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

/** Menghapus sesi staf. */
export async function clearCurrentStaff(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/* --------------------------------- Pesanan ---------------------------------- */

interface ExtraOrderInput {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  serviceId: string;
  serviceName: string;
  packageName: string;
  quantity: number;
  unitPrice: number;
  createdAt: string;
  deadlineAt: string;
  completedAt?: string;
  assignedStaffId?: string;
  documentName?: string;
}

function buildOrder(input: ExtraOrderInput): Order {
  const subtotal = input.unitPrice * input.quantity;

  return {
    id: input.id,
    orderNumber: input.orderNumber,
    customerId: input.customerId,
    status: input.status,
    subtotal,
    discountAmount: 0,
    totalAmount: subtotal,
    deadlineAt: input.deadlineAt,
    createdAt: input.createdAt,
    updatedAt: input.completedAt ?? input.createdAt,
    completedAt: input.completedAt,
    assignedStaffId: input.assignedStaffId,
    items: [
      {
        id: `oi-${input.id}`,
        orderId: input.id,
        serviceId: input.serviceId,
        packageId: "",
        serviceName: input.serviceName,
        packageName: input.packageName,
        quantity: input.quantity,
        unitPrice: input.unitPrice,
        subtotal,
      },
    ],
    statusLogs: [
      {
        id: `osl-${input.id}-1`,
        orderId: input.id,
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: input.createdAt,
      },
      {
        id: `osl-${input.id}-2`,
        orderId: input.id,
        oldStatus: "pending",
        newStatus: input.status,
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: input.completedAt ?? input.createdAt,
      },
    ],
    notes: [],
    documents: input.documentName
      ? [
          {
            id: `doc-${input.id}-1`,
            orderId: input.id,
            documentType: "customer_input",
            originalFilename: input.documentName,
            mimeType: "application/pdf",
            fileSize: 1048576,
            version: 1,
            visibility: "customer",
            createdAt: input.createdAt,
          },
        ]
      : [],
  };
}

/** Penugasan staf pada pesanan pelanggan yang sudah ada (PRD 6.2). */
const orderAssignments: Record<string, string> = {
  "ord-0002": "staf-005",
  "ord-0005": "staf-005",
  "ord-0006": "staf-005",
};

const extraOrders: Order[] = [
  buildOrder({
    id: "ord-1001",
    orderNumber: "ORD-20261209-1001",
    customerId: "cus-002",
    status: "paid",
    serviceId: "SVC-002",
    serviceName: "AI Detection",
    packageName: "Reguler",
    quantity: 24,
    unitPrice: 6000,
    createdAt: "2026-12-09T01:10:00.000Z",
    deadlineAt: "2026-12-12T09:00:00.000Z",
    assignedStaffId: "staf-005",
    documentName: "proposal-tesis.pdf",
  }),
  buildOrder({
    id: "ord-1002",
    orderNumber: "ORD-20261207-1002",
    customerId: "cus-003",
    status: "in_progress",
    serviceId: "SVC-004",
    serviceName: "Parafrase dan Penyuntingan",
    packageName: "Parafrase Standar",
    quantity: 3100,
    unitPrice: 400,
    createdAt: "2026-12-07T03:40:00.000Z",
    deadlineAt: "2026-12-13T09:00:00.000Z",
    assignedStaffId: "staf-005",
    documentName: "artikel-ilmiah.docx",
  }),
  buildOrder({
    id: "ord-1003",
    orderNumber: "ORD-20261202-1003",
    customerId: "cus-004",
    status: "completed",
    serviceId: "SVC-001",
    serviceName: "Pemeriksaan Similarity",
    packageName: "Reguler",
    quantity: 30,
    unitPrice: 7500,
    createdAt: "2026-12-02T02:15:00.000Z",
    deadlineAt: "2026-12-05T09:00:00.000Z",
    completedAt: "2026-12-04T10:20:00.000Z",
    assignedStaffId: "staf-005",
    documentName: "skripsi-lengkap.pdf",
  }),
  buildOrder({
    id: "ord-1004",
    orderNumber: "ORD-20261211-1004",
    customerId: "cus-005",
    status: "waiting_payment",
    serviceId: "SVC-005",
    serviceName: "Konsultasi Skripsi",
    packageName: "Sesi Tunggal",
    quantity: 1,
    unitPrice: 150000,
    createdAt: "2026-12-11T00:30:00.000Z",
    deadlineAt: "2026-12-18T09:00:00.000Z",
    documentName: "draft-bab1.pdf",
  }),
  buildOrder({
    id: "ord-1005",
    orderNumber: "ORD-20261206-1005",
    customerId: "cus-002",
    status: "cancelled",
    serviceId: "SVC-003",
    serviceName: "Pemeriksaan DrillBit",
    packageName: "Pemeriksaan Tunggal",
    quantity: 1,
    unitPrice: 25000,
    createdAt: "2026-12-06T05:05:00.000Z",
    deadlineAt: "2026-12-09T09:00:00.000Z",
  }),
  buildOrder({
    id: "ord-1006",
    orderNumber: "ORD-20261210-1006",
    customerId: "cus-003",
    status: "payment_verification",
    serviceId: "SVC-007",
    serviceName: "Pendampingan Jurnal",
    packageName: "Penawaran khusus",
    quantity: 1,
    unitPrice: 900000,
    createdAt: "2026-12-10T07:20:00.000Z",
    deadlineAt: "2026-12-24T09:00:00.000Z",
    documentName: "naskah-jurnal.docx",
  }),
  buildOrder({
    id: "ord-1007",
    orderNumber: "ORD-20261208-1007",
    customerId: "cus-004",
    status: "queued",
    serviceId: "SVC-002",
    serviceName: "AI Detection",
    packageName: "Prioritas",
    quantity: 18,
    unitPrice: 10000,
    createdAt: "2026-12-08T04:00:00.000Z",
    deadlineAt: "2026-12-12T09:00:00.000Z",
    assignedStaffId: "staf-005",
    documentName: "bab-4-5.pdf",
  }),
];

/** Seluruh pesanan platform (semua pelanggan) untuk kebutuhan portal admin. */
export const platformOrders: Order[] = [
  ...customerOrders.map((order) => ({
    ...order,
    assignedStaffId: orderAssignments[order.id],
  })),
  ...extraOrders,
];

/* -------------------------------- Pembayaran -------------------------------- */

interface ExtraPaymentInput {
  id: string;
  orderId: string;
  paymentNumber: string;
  paymentMethod: Payment["paymentMethod"];
  amount: number;
  status: Payment["status"];
  createdAt: string;
  paidAt?: string;
  expiredAt?: string;
  proofUploaded?: boolean;
}

function buildPayment(input: ExtraPaymentInput): Payment {
  const isBank = input.paymentMethod === "bank_transfer";

  return {
    id: input.id,
    orderId: input.orderId,
    paymentNumber: input.paymentNumber,
    provider: isBank ? "Bank Transfer" : "QRIS Gateway",
    providerReference: isBank
      ? `TRF-${input.id.slice(-4)}-A1`
      : `QR-${input.id.slice(-4)}-B2`,
    paymentMethod: input.paymentMethod,
    amount: input.amount,
    status: input.status,
    expiresAt: input.expiredAt,
    paidAt: input.paidAt,
    createdAt: input.createdAt,
    bankAccount: isBank
      ? {
          bank: "Bank Contoh",
          accountNumber: "1234567890",
          accountName: "Pustakin",
        }
      : undefined,
    proofUploaded: input.proofUploaded,
  };
}

const extraPayments: Payment[] = [
  buildPayment({
    id: "pay-1001",
    orderId: "ord-1001",
    paymentNumber: "PAY-20261209-1001",
    paymentMethod: "qris",
    amount: 144000,
    status: "paid",
    createdAt: "2026-12-09T01:10:20.000Z",
    paidAt: "2026-12-09T01:22:00.000Z",
  }),
  buildPayment({
    id: "pay-1002",
    orderId: "ord-1002",
    paymentNumber: "PAY-20261207-1002",
    paymentMethod: "bank_transfer",
    amount: 1240000,
    status: "paid",
    createdAt: "2026-12-07T03:40:20.000Z",
    paidAt: "2026-12-07T05:10:00.000Z",
    proofUploaded: true,
  }),
  buildPayment({
    id: "pay-1003",
    orderId: "ord-1003",
    paymentNumber: "PAY-20261202-1003",
    paymentMethod: "qris",
    amount: 225000,
    status: "paid",
    createdAt: "2026-12-02T02:15:20.000Z",
    paidAt: "2026-12-02T02:31:00.000Z",
  }),
  buildPayment({
    id: "pay-1004",
    orderId: "ord-1004",
    paymentNumber: "PAY-20261211-1004",
    paymentMethod: "qris",
    amount: 150000,
    status: "waiting_payment",
    createdAt: "2026-12-11T00:30:20.000Z",
    expiredAt: "2026-12-11T12:30:20.000Z",
  }),
  buildPayment({
    id: "pay-1005",
    orderId: "ord-1005",
    paymentNumber: "PAY-20261206-1005",
    paymentMethod: "qris",
    amount: 25000,
    status: "expired",
    createdAt: "2026-12-06T05:05:20.000Z",
    expiredAt: "2026-12-06T17:05:20.000Z",
  }),
  buildPayment({
    id: "pay-1006",
    orderId: "ord-1006",
    paymentNumber: "PAY-20261210-1006",
    paymentMethod: "bank_transfer",
    amount: 900000,
    status: "verification",
    createdAt: "2026-12-10T07:25:00.000Z",
    proofUploaded: true,
  }),
  buildPayment({
    id: "pay-1007",
    orderId: "ord-1007",
    paymentNumber: "PAY-20261208-1007",
    paymentMethod: "qris",
    amount: 180000,
    status: "paid",
    createdAt: "2026-12-08T04:00:20.000Z",
    paidAt: "2026-12-08T04:12:00.000Z",
  }),
];

/** Seluruh pembayaran platform (semua pelanggan). */
export const platformPayments: Payment[] = [...customerPayments, ...extraPayments];

/* --------------------------------- Pelanggan -------------------------------- */

const rawCustomers: Omit<
  CustomerAccount,
  "ordersCount" | "totalSpent" | "lastOrderAt"
>[] = [
  {
    id: "cus-001",
    fullName: "Budi Santoso",
    email: "budi.santoso@example.com",
    phone: "081234567890",
    institution: "Universitas Contoh",
    status: "active",
    registeredAt: "2026-11-20T02:00:00.000Z",
  },
  {
    id: "cus-002",
    fullName: "Nadia Putri",
    email: "nadia.putri@example.com",
    phone: "081234567891",
    institution: "Institut Teknologi Contoh",
    status: "active",
    registeredAt: "2026-10-02T02:00:00.000Z",
  },
  {
    id: "cus-003",
    fullName: "Ahmad Fauzi",
    email: "ahmad.fauzi@example.com",
    phone: "081234567892",
    institution: "Universitas Negeri Contoh",
    status: "active",
    registeredAt: "2026-09-14T02:00:00.000Z",
  },
  {
    id: "cus-004",
    fullName: "Siti Rahma",
    email: "siti.rahma@example.com",
    phone: "081234567893",
    institution: "Politeknik Contoh",
    status: "pending",
    registeredAt: "2026-12-01T02:00:00.000Z",
  },
  {
    id: "cus-005",
    fullName: "Dewi Lestari",
    email: "dewi.lestari@example.com",
    phone: "081234567894",
    status: "suspended",
    registeredAt: "2026-08-08T02:00:00.000Z",
  },
];

export const customerAccounts: CustomerAccount[] = rawCustomers.map((customer) => {
  const orders = platformOrders.filter((order) => order.customerId === customer.id);
  const totalSpent = platformPayments
    .filter(
      (payment) =>
        payment.status === "paid" &&
        orders.some((order) => order.id === payment.orderId),
    )
    .reduce((sum, payment) => sum + payment.amount, 0);
  const lastOrderAt = orders
    .map((order) => order.createdAt)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  return {
    ...customer,
    ordersCount: orders.length,
    totalSpent,
    lastOrderAt,
  };
});

/** Catatan pelayanan internal tentang pelanggan (PRD 6.5). */
export const customerNotes: CustomerNote[] = [
  {
    id: "cnote-0001",
    customerId: "cus-001",
    authorName: "Maya Sari",
    note: "Pelanggan responsif; menyukai komunikasi melalui email.",
    createdAt: "2026-12-05T03:00:00.000Z",
  },
  {
    id: "cnote-0002",
    customerId: "cus-005",
    authorName: "Maya Sari",
    note: "Akun ditangguhkan sementara terkait peninjauan permintaan refund.",
    createdAt: "2026-12-06T04:30:00.000Z",
  },
];

/* ------------------------------- Audit & aktivitas ------------------------------ */

export const auditLogs: AuditLogEntry[] = [
  {
    id: "aud-0001",
    actorName: "Rina Wijaya",
    actorRole: "super_admin",
    action: "auth.login",
    description: "Masuk ke portal admin.",
    ipAddress: "10.0.0.11",
    createdAt: "2026-12-11T01:02:00.000Z",
  },
  {
    id: "aud-0002",
    actorName: "Dimas Nugroho",
    actorRole: "finance",
    action: "payments.verify",
    description: "Memverifikasi bukti transfer PAY-20261210-1006.",
    referenceType: "payment",
    referenceId: "pay-1006",
    ipAddress: "10.0.0.24",
    createdAt: "2026-12-10T08:10:00.000Z",
  },
  {
    id: "aud-0003",
    actorName: "Andi Prasetyo",
    actorRole: "admin",
    action: "orders.change_status",
    description: "Mengubah status ORD-20261207-1002 menjadi Sedang Dikerjakan.",
    referenceType: "order",
    referenceId: "ord-1002",
    ipAddress: "10.0.0.15",
    createdAt: "2026-12-10T06:35:00.000Z",
  },
  {
    id: "aud-0004",
    actorName: "Andi Prasetyo",
    actorRole: "admin",
    action: "orders.assign",
    description: "Menugaskan ORD-20261208-1007 kepada Yusuf Hidayat.",
    referenceType: "order",
    referenceId: "ord-1007",
    ipAddress: "10.0.0.15",
    createdAt: "2026-12-08T04:05:00.000Z",
  },
  {
    id: "aud-0005",
    actorName: "Rina Wijaya",
    actorRole: "super_admin",
    action: "services.update",
    description: "Memperbarui harga paket Prioritas pada Pemeriksaan Similarity.",
    referenceType: "service",
    referenceId: "SVC-001",
    ipAddress: "10.0.0.11",
    createdAt: "2026-12-07T02:20:00.000Z",
  },
  {
    id: "aud-0006",
    actorName: "Rina Wijaya",
    actorRole: "super_admin",
    action: "staff.update_role",
    description: "Mengubah role Lestari Anggraini menjadi Operator.",
    referenceType: "staff",
    referenceId: "staf-006",
    ipAddress: "10.0.0.11",
    createdAt: "2026-12-06T02:05:00.000Z",
  },
  {
    id: "aud-0007",
    actorName: "Yusuf Hidayat",
    actorRole: "operator",
    action: "documents.download",
    description: "Mengunduh dokumen masukan skripsi-lengkap.pdf.",
    referenceType: "document",
    referenceId: "doc-1003-1",
    ipAddress: "10.0.0.31",
    createdAt: "2026-12-04T09:40:00.000Z",
  },
  {
    id: "aud-0008",
    actorName: "Rina Wijaya",
    actorRole: "super_admin",
    action: "settings.update",
    description: "Memperbarui nomor rekening penerima pada pengaturan pembayaran.",
    referenceType: "settings",
    referenceId: "payment",
    ipAddress: "10.0.0.11",
    createdAt: "2026-12-03T03:15:00.000Z",
  },
  {
    id: "aud-0009",
    actorName: "Andi Prasetyo",
    actorRole: "admin",
    action: "documents.delete",
    description: "Menghapus dokumen internal revisi pada ORD-20261205-0006.",
    referenceType: "document",
    referenceId: "doc-0006-1",
    ipAddress: "10.0.0.15",
    createdAt: "2026-12-02T07:00:00.000Z",
  },
  {
    id: "aud-0010",
    actorName: "Maya Sari",
    actorRole: "customer_service",
    action: "customers.update",
    description: "Menambahkan catatan pelayanan untuk pelanggan Nadia Putri.",
    referenceType: "customer",
    referenceId: "cus-002",
    ipAddress: "10.0.0.18",
    createdAt: "2026-12-01T02:45:00.000Z",
  },
];

export const activityFeed: AdminActivityItem[] = [
  {
    id: "act-0001",
    actorName: "Dimas Nugroho",
    action: "memverifikasi pembayaran",
    target: "PAY-20261210-1006",
    createdAt: "2026-12-10T08:10:00.000Z",
  },
  {
    id: "act-0002",
    actorName: "Andi Prasetyo",
    action: "memperbarui status pesanan",
    target: "ORD-20261207-1002",
    createdAt: "2026-12-10T06:35:00.000Z",
  },
  {
    id: "act-0003",
    actorName: "Yusuf Hidayat",
    action: "mengunggah hasil pengerjaan",
    target: "ORD-20261202-1003",
    createdAt: "2026-12-04T10:20:00.000Z",
  },
  {
    id: "act-0004",
    actorName: "Maya Sari",
    action: "menambahkan catatan pelanggan",
    target: "Nadia Putri",
    createdAt: "2026-12-01T02:45:00.000Z",
  },
];

/* ------------------------------- Notifikasi admin ------------------------------ */

export const adminNotifications: AdminNotificationItem[] = [
  {
    id: "anf-0001",
    category: "new_order",
    title: "Pesanan masuk",
    message: "ORD-20261211-1004 dibuat oleh Dewi Lestari.",
    isRead: false,
    href: "/admin/pesanan/ord-1004",
    createdAt: "2026-12-11T00:30:00.000Z",
  },
  {
    id: "anf-0002",
    category: "payment_received",
    title: "Pembayaran diterima",
    message: "PAY-20261209-1001 telah terverifikasi melalui QRIS.",
    isRead: false,
    href: "/admin/pembayaran/pay-1001",
    createdAt: "2026-12-09T01:22:00.000Z",
  },
  {
    id: "anf-0003",
    category: "payment_failed",
    title: "Pembayaran gagal",
    message: "PAY-20261206-1005 kedaluwarsa sebelum pembayaran diterima.",
    isRead: false,
    href: "/admin/pembayaran/pay-1005",
    createdAt: "2026-12-06T17:05:20.000Z",
  },
  {
    id: "anf-0004",
    category: "deadline_soon",
    title: "Deadline mendekat",
    message: "ORD-20261209-1001 mendekati tenggat pengerjaan.",
    isRead: false,
    href: "/admin/pesanan/ord-1001",
    createdAt: "2026-12-10T23:00:00.000Z",
  },
  {
    id: "anf-0005",
    category: "needs_action",
    title: "Membutuhkan tindakan",
    message: "ORD-20261210-1006 menunggu verifikasi bukti transfer.",
    isRead: true,
    href: "/admin/pembayaran/pay-1006",
    createdAt: "2026-12-10T07:25:00.000Z",
  },
  {
    id: "anf-0006",
    category: "new_assignment",
    title: "Penugasan baru",
    message: "ORD-20261208-1007 ditugaskan kepada Anda.",
    isRead: true,
    href: "/admin/pesanan/ord-1007",
    createdAt: "2026-12-08T04:05:00.000Z",
  },
  {
    id: "anf-0007",
    category: "work_completed",
    title: "Pekerjaan selesai",
    message: "ORD-20261202-1003 telah selesai dan hasil diunggah.",
    isRead: true,
    href: "/admin/pesanan/ord-1003",
    createdAt: "2026-12-04T10:20:00.000Z",
  },
];

/* --------------------------- Riwayat callback gateway -------------------------- */

export const gatewayCallbacks: GatewayCallback[] = [
  {
    id: "gcb-0001",
    paymentId: "pay-1001",
    event: "payment.success",
    status: "processed",
    payloadSummary: "order_id=ord-1001, amount=144000, status=settlement",
    signatureValid: true,
    receivedAt: "2026-12-09T01:22:00.000Z",
  },
  {
    id: "gcb-0002",
    paymentId: "pay-1007",
    event: "payment.success",
    status: "processed",
    payloadSummary: "order_id=ord-1007, amount=180000, status=settlement",
    signatureValid: true,
    receivedAt: "2026-12-08T04:12:00.000Z",
  },
  {
    id: "gcb-0003",
    paymentId: "pay-1005",
    event: "payment.expired",
    status: "processed",
    payloadSummary: "order_id=ord-1005, status=expire",
    signatureValid: true,
    receivedAt: "2026-12-06T17:05:20.000Z",
  },
  {
    id: "gcb-0004",
    paymentId: "pay-1004",
    event: "payment.pending",
    status: "received",
    payloadSummary: "order_id=ord-1004, amount=150000, status=pending",
    signatureValid: true,
    receivedAt: "2026-12-11T00:30:30.000Z",
  },
  {
    id: "gcb-0005",
    paymentId: "pay-1006",
    event: "payment.callback_rejected",
    status: "failed",
    payloadSummary: "Signature tidak cocok pada percobaan pertama.",
    signatureValid: false,
    receivedAt: "2026-12-10T07:26:00.000Z",
  },
];

/* ---------------------------------- Helper ---------------------------------- */

/**
 * Staf yang sedang masuk berdasarkan cookie sesi (PRD 7 — RBAC).
 * Bila cookie tidak ada atau akunnya nonaktif, dipakai staf bawaan.
 */
export async function getCurrentStaff(): Promise<StaffMember> {
  const store = await cookies();
  const staffId = store.get(SESSION_COOKIE)?.value;
  const member = staffMembers.find((item) => item.id === staffId);

  return member && member.isActive ? member : defaultStaff;
}

export function getStaffMembers(): StaffMember[] {
  return [...staffMembers];
}

export function getStaffById(id: string): StaffMember | undefined {
  return staffMembers.find((member) => member.id === id);
}

export function getStaffIdByName(name: string): string | undefined {
  return staffMembers.find((member) => member.fullName === name)?.id;
}

export function getPlatformOrders(): Order[] {
  return [...platformOrders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getPlatformOrderById(id: string): Order | undefined {
  return platformOrders.find((order) => order.id === id);
}

export function getPlatformPayments(): Payment[] {
  return [...platformPayments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getPlatformPaymentById(id: string): Payment | undefined {
  return platformPayments.find((payment) => payment.id === id);
}

export function getGatewayCallbacks(paymentId: string): GatewayCallback[] {
  return gatewayCallbacks
    .filter((callback) => callback.paymentId === paymentId)
    .sort(
      (a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime(),
    );
}

export function getCustomerAccounts(): CustomerAccount[] {
  return [...customerAccounts];
}

export function getCustomerAccountById(id: string): CustomerAccount | undefined {
  return customerAccounts.find((customer) => customer.id === id);
}

export function getCustomerAccountName(id: string): string {
  return customerAccounts.find((customer) => customer.id === id)?.fullName ?? "—";
}

export function getCustomerNotes(customerId: string): CustomerNote[] {
  return customerNotes
    .filter((note) => note.customerId === customerId)
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function getOrdersByCustomer(customerId: string): Order[] {
  return getPlatformOrders().filter((order) => order.customerId === customerId);
}

export function getOrdersByStaff(staffId: string): Order[] {
  return getPlatformOrders().filter((order) => order.assignedStaffId === staffId);
}

export function getAuditLogs(): AuditLogEntry[] {
  return [...auditLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getActivityFeed(): AdminActivityItem[] {
  return [...activityFeed].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getAdminNotifications(): AdminNotificationItem[] {
  return [...adminNotifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getUnreadAdminNotificationCount(): number {
  return adminNotifications.filter((notification) => !notification.isRead).length;
}

const PROCESSING_STATUSES: OrderStatus[] = [
  "paid",
  "queued",
  "in_progress",
  "revision",
];

const PENDING_PAYMENT_STATUSES: OrderStatus[] = [
  "pending",
  "waiting_payment",
  "payment_verification",
  "rejected",
];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function getAdminStats(): AdminStats {
  const now = new Date(mockNow).getTime();

  return {
    totalRevenue: platformPayments
      .filter((payment) => payment.status === "paid")
      .reduce((sum, payment) => sum + payment.amount, 0),
    totalOrders: platformOrders.length,
    newOrders: platformOrders.filter(
      (order) => now - new Date(order.createdAt).getTime() <= WEEK_MS,
    ).length,
    processing: platformOrders.filter((order) =>
      PROCESSING_STATUSES.includes(order.status),
    ).length,
    completed: platformOrders.filter((order) => order.status === "completed").length,
    pendingPayments: platformOrders.filter((order) =>
      PENDING_PAYMENT_STATUSES.includes(order.status),
    ).length,
  };
}

/** Statistik performa staf dihitung dari pesanan yang ditugaskan (PRD 6.7). */
export function getStaffStats(): StaffMember[] {
  return staffMembers.map((member) => {
    const assigned = platformOrders.filter(
      (order) => order.assignedStaffId === member.id,
    );
    const completed = assigned.filter((order) => order.status === "completed");
    const onTime = completed.filter(
      (order) =>
        order.completedAt !== undefined &&
        new Date(order.completedAt).getTime() <= new Date(order.deadlineAt).getTime(),
    );

    return {
      ...member,
      activeAssignments: assigned.filter((order) =>
        PROCESSING_STATUSES.includes(order.status),
      ).length,
      completedAssignments: completed.length + (member.id === "staf-005" ? 118 : 0),
      onTimeRate:
        member.id === "staf-005" && onTime.length > 0
          ? 0.94
          : completed.length > 0
            ? onTime.length / completed.length
            : 1,
    };
  });
}
