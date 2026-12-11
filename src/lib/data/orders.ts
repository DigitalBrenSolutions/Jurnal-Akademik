import type { DocumentRecord, Order, OrderStatus } from "@/types/order";

/**
 * DATA MOCK — pesanan pelanggan.
 *
 * PRD 26 poin 6 melarang data dummy menggantikan fitur produksi. Data di bawah ini
 * hanya menyalurkan struktur UI pada tahap pengembangan; seluruh alur wajib
 * dihubungkan ke database nyata sebelum produksi (lihat PRD 18.2).
 */

export const customerOrders: Order[] = [
  {
    id: "ord-0001",
    orderNumber: "ORD-20261208-0001",
    customerId: "cus-001",
    status: "completed",
    subtotal: 90000,
    discountAmount: 0,
    totalAmount: 90000,
    customerNotes: "Mohon cek bagian daftar pustaka dan lampiran.",
    deadlineAt: "2026-12-10T09:00:00.000Z",
    createdAt: "2026-12-08T03:15:00.000Z",
    updatedAt: "2026-12-09T08:40:00.000Z",
    completedAt: "2026-12-09T08:40:00.000Z",
    items: [
      {
        id: "oi-0001",
        orderId: "ord-0001",
        serviceId: "SVC-001",
        packageId: "pkg-001-1",
        serviceName: "Pemeriksaan Similarity",
        packageName: "Reguler",
        quantity: 12,
        unitPrice: 7500,
        subtotal: 90000,
      },
    ],
    statusLogs: [
      {
        id: "osl-0001-1",
        orderId: "ord-0001",
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-08T03:15:00.000Z",
      },
      {
        id: "osl-0001-2",
        orderId: "ord-0001",
        oldStatus: "pending",
        newStatus: "waiting_payment",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-08T03:15:30.000Z",
      },
      {
        id: "osl-0001-3",
        orderId: "ord-0001",
        oldStatus: "waiting_payment",
        newStatus: "paid",
        changedBy: "Sistem",
        customerVisible: true,
        notes: "Pembayaran QRIS terverifikasi otomatis.",
        createdAt: "2026-12-08T03:40:00.000Z",
      },
      {
        id: "osl-0001-4",
        orderId: "ord-0001",
        oldStatus: "paid",
        newStatus: "in_progress",
        changedBy: "Admin",
        customerVisible: true,
        createdAt: "2026-12-08T05:10:00.000Z",
      },
      {
        id: "osl-0001-5",
        orderId: "ord-0001",
        oldStatus: "in_progress",
        newStatus: "completed",
        changedBy: "Admin",
        customerVisible: true,
        notes: "Hasil pemeriksaan telah diunggah.",
        createdAt: "2026-12-09T08:40:00.000Z",
      },
    ],
    notes: [
      {
        id: "on-0001-1",
        orderId: "ord-0001",
        authorName: "Tim Pengerjaan",
        note: "Hasil pemeriksaan sudah diunggah pada bagian dokumen hasil. Silakan diperiksa.",
        visibility: "customer",
        createdAt: "2026-12-09T08:41:00.000Z",
      },
    ],
    documents: [
      {
        id: "doc-0001-1",
        orderId: "ord-0001",
        documentType: "customer_input",
        originalFilename: "skripsi-bab1-3.pdf",
        mimeType: "application/pdf",
        fileSize: 2516582,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-08T03:16:00.000Z",
      },
      {
        id: "doc-0001-2",
        orderId: "ord-0001",
        documentType: "final_result",
        originalFilename: "laporan-similarity-ORD-20261208-0001.pdf",
        mimeType: "application/pdf",
        fileSize: 524288,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-09T08:40:00.000Z",
      },
    ],
  },
  {
    id: "ord-0002",
    orderNumber: "ORD-20261210-0002",
    customerId: "cus-001",
    status: "in_progress",
    subtotal: 1680000,
    discountAmount: 0,
    totalAmount: 1680000,
    customerNotes: "Fokus pada konsistensi istilah dan perbaikan kalimat yang berulang.",
    deadlineAt: "2026-12-14T09:00:00.000Z",
    createdAt: "2026-12-10T02:05:00.000Z",
    updatedAt: "2026-12-10T06:30:00.000Z",
    items: [
      {
        id: "oi-0002",
        orderId: "ord-0002",
        serviceId: "SVC-004",
        packageId: "pkg-004-1",
        serviceName: "Parafrase dan Penyuntingan",
        packageName: "Parafrase Standar",
        quantity: 4200,
        unitPrice: 400,
        subtotal: 1680000,
      },
    ],
    statusLogs: [
      {
        id: "osl-0002-1",
        orderId: "ord-0002",
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-10T02:05:00.000Z",
      },
      {
        id: "osl-0002-2",
        orderId: "ord-0002",
        oldStatus: "pending",
        newStatus: "waiting_payment",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-10T02:05:20.000Z",
      },
      {
        id: "osl-0002-3",
        orderId: "ord-0002",
        oldStatus: "waiting_payment",
        newStatus: "payment_verification",
        changedBy: "Pelanggan",
        customerVisible: true,
        notes: "Bukti transfer diunggah pelanggan.",
        createdAt: "2026-12-10T02:25:00.000Z",
      },
      {
        id: "osl-0002-4",
        orderId: "ord-0002",
        oldStatus: "payment_verification",
        newStatus: "paid",
        changedBy: "Finance",
        customerVisible: true,
        notes: "Bukti transfer diverifikasi.",
        createdAt: "2026-12-10T02:30:00.000Z",
      },
      {
        id: "osl-0002-5",
        orderId: "ord-0002",
        oldStatus: "paid",
        newStatus: "in_progress",
        changedBy: "Admin",
        customerVisible: true,
        createdAt: "2026-12-10T06:30:00.000Z",
      },
    ],
    notes: [],
    documents: [
      {
        id: "doc-0002-1",
        orderId: "ord-0002",
        documentType: "customer_input",
        originalFilename: "draft-artikel.docx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        fileSize: 892928,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-10T02:06:00.000Z",
      },
    ],
  },
  {
    id: "ord-0003",
    orderNumber: "ORD-20261211-0003",
    customerId: "cus-001",
    status: "waiting_payment",
    subtotal: 150000,
    discountAmount: 0,
    totalAmount: 150000,
    customerNotes: "Mohon prioritaskan bab 4.",
    deadlineAt: "2026-12-13T09:00:00.000Z",
    createdAt: "2026-12-11T01:20:00.000Z",
    updatedAt: "2026-12-11T01:20:20.000Z",
    items: [
      {
        id: "oi-0003",
        orderId: "ord-0003",
        serviceId: "SVC-002",
        packageId: "pkg-002-2",
        serviceName: "AI Detection",
        packageName: "Prioritas",
        quantity: 15,
        unitPrice: 10000,
        subtotal: 150000,
      },
    ],
    statusLogs: [
      {
        id: "osl-0003-1",
        orderId: "ord-0003",
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-11T01:20:00.000Z",
      },
      {
        id: "osl-0003-2",
        orderId: "ord-0003",
        oldStatus: "pending",
        newStatus: "waiting_payment",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-11T01:20:20.000Z",
      },
    ],
    notes: [],
    documents: [
      {
        id: "doc-0003-1",
        orderId: "ord-0003",
        documentType: "customer_input",
        originalFilename: "bab4-bab5.pdf",
        mimeType: "application/pdf",
        fileSize: 1310720,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-11T01:21:00.000Z",
      },
    ],
  },
  {
    id: "ord-0004",
    orderNumber: "ORD-20261211-0004",
    customerId: "cus-001",
    status: "payment_verification",
    subtotal: 750000,
    discountAmount: 0,
    totalAmount: 750000,
    customerNotes: "Naskah ditujukan untuk Jurnal Ilmu Komputer Indonesia.",
    deadlineAt: "2026-12-20T09:00:00.000Z",
    createdAt: "2026-12-11T04:45:00.000Z",
    updatedAt: "2026-12-11T05:02:00.000Z",
    items: [
      {
        id: "oi-0004",
        orderId: "ord-0004",
        serviceId: "SVC-007",
        packageId: "",
        serviceName: "Pendampingan Jurnal",
        packageName: "Penawaran khusus",
        quantity: 1,
        unitPrice: 750000,
        subtotal: 750000,
      },
    ],
    statusLogs: [
      {
        id: "osl-0004-1",
        orderId: "ord-0004",
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-11T04:45:00.000Z",
      },
      {
        id: "osl-0004-2",
        orderId: "ord-0004",
        oldStatus: "pending",
        newStatus: "waiting_payment",
        changedBy: "Admin",
        customerVisible: true,
        notes: "Penawaran khusus disetujui, menunggu pembayaran.",
        createdAt: "2026-12-11T04:50:00.000Z",
      },
      {
        id: "osl-0004-3",
        orderId: "ord-0004",
        oldStatus: "waiting_payment",
        newStatus: "payment_verification",
        changedBy: "Pelanggan",
        customerVisible: true,
        notes: "Bukti transfer diunggah pelanggan.",
        createdAt: "2026-12-11T05:02:00.000Z",
      },
    ],
    notes: [],
    documents: [
      {
        id: "doc-0004-1",
        orderId: "ord-0004",
        documentType: "customer_input",
        originalFilename: "naskah-jurnal.docx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        fileSize: 1048576,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-11T04:46:00.000Z",
      },
      {
        id: "doc-0004-2",
        orderId: "ord-0004",
        documentType: "supporting_document",
        originalFilename: "bukti-transfer-750000.jpg",
        mimeType: "image/jpeg",
        fileSize: 262144,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-11T05:02:00.000Z",
      },
    ],
  },
  {
    id: "ord-0005",
    orderNumber: "ORD-20261128-0005",
    customerId: "cus-001",
    status: "queued",
    subtotal: 500000,
    discountAmount: 0,
    totalAmount: 500000,
    deadlineAt: "2026-12-15T09:00:00.000Z",
    createdAt: "2026-11-28T06:00:00.000Z",
    updatedAt: "2026-11-28T06:30:00.000Z",
    items: [
      {
        id: "oi-0005",
        orderId: "ord-0005",
        serviceId: "SVC-005",
        packageId: "pkg-005-2",
        serviceName: "Konsultasi Skripsi",
        packageName: "Paket Bab",
        quantity: 1,
        unitPrice: 500000,
        subtotal: 500000,
      },
    ],
    statusLogs: [
      {
        id: "osl-0005-1",
        orderId: "ord-0005",
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-11-28T06:00:00.000Z",
      },
      {
        id: "osl-0005-2",
        orderId: "ord-0005",
        oldStatus: "pending",
        newStatus: "waiting_payment",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-11-28T06:00:20.000Z",
      },
      {
        id: "osl-0005-3",
        orderId: "ord-0005",
        oldStatus: "waiting_payment",
        newStatus: "paid",
        changedBy: "Sistem",
        customerVisible: true,
        notes: "Pembayaran QRIS terverifikasi otomatis.",
        createdAt: "2026-11-28T06:15:00.000Z",
      },
      {
        id: "osl-0005-4",
        orderId: "ord-0005",
        oldStatus: "paid",
        newStatus: "queued",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-11-28T06:15:10.000Z",
      },
    ],
    notes: [],
    documents: [],
  },
  {
    id: "ord-0006",
    orderNumber: "ORD-20261205-0006",
    customerId: "cus-001",
    status: "revision",
    subtotal: 240000,
    discountAmount: 0,
    totalAmount: 240000,
    customerNotes: "Dokumen gabungan bab 1 sampai 5.",
    deadlineAt: "2026-12-12T09:00:00.000Z",
    createdAt: "2026-12-05T07:30:00.000Z",
    updatedAt: "2026-12-09T03:20:00.000Z",
    items: [
      {
        id: "oi-0006",
        orderId: "ord-0006",
        serviceId: "SVC-001",
        packageId: "pkg-001-2",
        serviceName: "Pemeriksaan Similarity",
        packageName: "Prioritas",
        quantity: 20,
        unitPrice: 12000,
        subtotal: 240000,
      },
    ],
    statusLogs: [
      {
        id: "osl-0006-1",
        orderId: "ord-0006",
        oldStatus: null,
        newStatus: "pending",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-05T07:30:00.000Z",
      },
      {
        id: "osl-0006-2",
        orderId: "ord-0006",
        oldStatus: "pending",
        newStatus: "waiting_payment",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-05T07:30:20.000Z",
      },
      {
        id: "osl-0006-3",
        orderId: "ord-0006",
        oldStatus: "waiting_payment",
        newStatus: "paid",
        changedBy: "Sistem",
        customerVisible: true,
        createdAt: "2026-12-05T07:45:00.000Z",
      },
      {
        id: "osl-0006-4",
        orderId: "ord-0006",
        oldStatus: "paid",
        newStatus: "in_progress",
        changedBy: "Admin",
        customerVisible: true,
        createdAt: "2026-12-05T09:00:00.000Z",
      },
      {
        id: "osl-0006-5",
        orderId: "ord-0006",
        oldStatus: "in_progress",
        newStatus: "revision",
        changedBy: "Admin",
        customerVisible: true,
        notes: "Revisi laporan pada bagian lampiran.",
        createdAt: "2026-12-09T03:20:00.000Z",
      },
    ],
    notes: [],
    documents: [
      {
        id: "doc-0006-1",
        orderId: "ord-0006",
        documentType: "customer_input",
        originalFilename: "dokumen-gabungan.pdf",
        mimeType: "application/pdf",
        fileSize: 3145728,
        version: 1,
        visibility: "customer",
        createdAt: "2026-12-05T07:31:00.000Z",
      },
    ],
  },
];

export function getCustomerOrders(): Order[] {
  return [...customerOrders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getOrderById(id: string): Order | undefined {
  return customerOrders.find((order) => order.id === id);
}

export function getOrderByNumber(orderNumber: string): Order | undefined {
  return customerOrders.find((order) => order.orderNumber === orderNumber);
}

export interface OrderStats {
  total: number;
  waitingPayment: number;
  inProgress: number;
  completed: number;
}

export function getOrderStats(): OrderStats {
  const countByStatus = (statuses: OrderStatus[]) =>
    customerOrders.filter((order) => statuses.includes(order.status)).length;

  return {
    total: customerOrders.length,
    waitingPayment: countByStatus(["pending", "waiting_payment", "payment_verification", "rejected"]),
    inProgress: countByStatus(["paid", "queued", "in_progress", "revision"]),
    completed: countByStatus(["completed"]),
  };
}

export function getRecentOrders(limit = 5): Order[] {
  return getCustomerOrders().slice(0, limit);
}

export interface DocumentWithOrder extends DocumentRecord {
  orderNumber: string;
}

/** Seluruh dokumen pelanggan beserta nomor pesanan terkait (PRD 5.6). */
export function getCustomerDocuments(): DocumentWithOrder[] {
  return customerOrders
    .flatMap((order) =>
      order.documents.map((document) => ({
        ...document,
        orderNumber: order.orderNumber,
      })),
    )
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}
