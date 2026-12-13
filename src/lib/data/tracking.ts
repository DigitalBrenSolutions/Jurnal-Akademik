import { createPublicClient } from "@/lib/supabase/public";
import type {
  DocumentRecord,
  DocumentType,
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusLog,
  Payment,
  PaymentMethodType,
  PaymentStatus,
} from "@/types/order";
import type { GuestContact } from "@/types/tracking";

/**
 * Pelacakan pesanan tamu berdasarkan nomor pesanan (PRD 5.5).
 *
 * Data dibaca melalui RPC `get_order_tracking` (SECURITY DEFINER) sehingga tabel
 * `orders`/`payments`/`documents` tetap tertutup dari anon. Fungsi mengembalikan
 * struktur snake_case (jsonb) yang dipetakan ke tipe UI di bawah.
 */

interface TrackingRow {
  order: {
    id: string;
    order_number: string;
    status: OrderStatus;
    subtotal: number;
    total_amount: number;
    customer_notes: string | null;
    deadline_at: string | null;
    created_at: string;
    updated_at: string;
    completed_at: string | null;
  };
  customer: {
    full_name: string;
    email: string;
    phone: string;
    institution: string | null;
  };
  items: Array<{
    id: string;
    order_id: string;
    service_id: string | null;
    package_id: string | null;
    service_name: string;
    package_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }>;
  status_logs: Array<{
    id: string;
    order_id: string;
    old_status: OrderStatus | null;
    new_status: OrderStatus;
    changed_by: string;
    customer_visible: boolean;
    notes: string | null;
    created_at: string;
  }>;
  payments: Array<{
    id: string;
    payment_number: string;
    payment_method: PaymentMethodType;
    amount: number;
    status: PaymentStatus;
    qr_code_url: string | null;
    expires_at: string | null;
    paid_at: string | null;
    created_at: string;
    bank_name: string | null;
    bank_account_number: string | null;
    bank_account_name: string | null;
    proof_uploaded: boolean;
  }>;
  documents: Array<{
    id: string;
    document_type: DocumentType;
    original_filename: string;
    mime_type: string;
    file_size: number;
    version: number;
    created_at: string;
  }>;
}

/** Data pesanan yang ditampilkan pada halaman lacak. */
export interface TrackedOrder {
  order: Order;
  contact: GuestContact;
  payment?: Payment;
}

function mapTracking(row: TrackingRow): TrackedOrder {
  const items: OrderItem[] = row.items.map((item) => ({
    id: item.id,
    orderId: item.order_id,
    serviceId: item.service_id ?? "",
    packageId: item.package_id ?? "",
    serviceName: item.service_name,
    packageName: item.package_name,
    quantity: item.quantity,
    unitPrice: Number(item.unit_price),
    subtotal: Number(item.subtotal),
  }));

  const statusLogs: OrderStatusLog[] = row.status_logs.map((log) => ({
    id: log.id,
    orderId: log.order_id,
    oldStatus: log.old_status,
    newStatus: log.new_status,
    changedBy: log.changed_by,
    customerVisible: log.customer_visible,
    notes: log.notes ?? undefined,
    createdAt: log.created_at,
  }));

  const documents: DocumentRecord[] = row.documents.map((document) => ({
    id: document.id,
    orderId: row.order.id,
    documentType: document.document_type,
    originalFilename: document.original_filename,
    mimeType: document.mime_type,
    fileSize: Number(document.file_size),
    version: document.version,
    visibility: "customer",
    createdAt: document.created_at,
  }));

  const paymentRow = row.payments[0];
  const payment: Payment | undefined = paymentRow
    ? {
        id: paymentRow.id,
        orderId: row.order.id,
        paymentNumber: paymentRow.payment_number,
        provider: "",
        paymentMethod: paymentRow.payment_method,
        amount: Number(paymentRow.amount),
        status: paymentRow.status,
        qrCodeUrl: paymentRow.qr_code_url ?? undefined,
        expiresAt: paymentRow.expires_at ?? undefined,
        paidAt: paymentRow.paid_at ?? undefined,
        createdAt: paymentRow.created_at,
        bankAccount:
          paymentRow.payment_method === "bank_transfer" &&
          paymentRow.bank_account_number
            ? {
                bank: paymentRow.bank_name ?? "",
                accountNumber: paymentRow.bank_account_number,
                accountName: paymentRow.bank_account_name ?? "",
              }
            : undefined,
        proofUploaded: paymentRow.proof_uploaded,
      }
    : undefined;

  return {
    order: {
      id: row.order.id,
      orderNumber: row.order.order_number,
      customerId: "",
      status: row.order.status,
      subtotal: Number(row.order.subtotal),
      totalAmount: Number(row.order.total_amount),
      customerNotes: row.order.customer_notes ?? undefined,
      deadlineAt: row.order.deadline_at ?? "",
      createdAt: row.order.created_at,
      updatedAt: row.order.updated_at,
      completedAt: row.order.completed_at ?? undefined,
      items,
      statusLogs,
      notes: [],
      documents,
    },
    contact: {
      fullName: row.customer.full_name,
      email: row.customer.email,
      phone: row.customer.phone,
      institution: row.customer.institution ?? undefined,
    },
    payment,
  };
}

/** Membaca data pelacakan satu pesanan; `null` bila nomor pesanan tidak ada. */
export async function getOrderTracking(
  orderNumber: string,
): Promise<TrackedOrder | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("get_order_tracking", {
    p_order_number: orderNumber,
  });

  if (error) throw error;
  if (!data) return null;

  return mapTracking(data as unknown as TrackingRow);
}
