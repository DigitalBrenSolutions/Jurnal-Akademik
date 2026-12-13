import { redirect } from "next/navigation";
import type {
  DocumentRecord,
  DocumentType,
  Invoice,
  Order,
  OrderItem,
  OrderNote,
  OrderStatus,
  OrderStatusLog,
  Payment,
  PaymentMethodType,
  PaymentStatus,
} from "@/types/order";
import type {
  AdminActivityItem,
  AdminNotificationCategory,
  AdminNotificationItem,
  AdminStats,
  CustomerAccount,
  CustomerAccountStatus,
  CustomerNote,
  GatewayCallback,
  StaffMember,
  StaffRole,
} from "@/types/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Pembacaan data portal admin dari Supabase (PRD 6.1 — dashboard memakai data
 * agregasi database sebenarnya, bukan data mock).
 *
 * Seluruh fungsi memakai klien server ber-sesi sehingga RLS `is_staff()`
 * mengizinkan pembacaan tabel operasional. Nilai uang (BIGINT) dan waktu
 * (timestamptz UTC) dipetakan ke tipe aplikasi camelCase.
 */

/* ------------------------------------ Staf ------------------------------------ */

interface StaffRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
}

/**
 * Memetakan baris `staff` ke tipe aplikasi. Statistik performa
 * (activeAssignments, completedAssignments, onTimeRate) dihitung terpisah dari
 * pesanan pada `getStaffStats()`.
 */
function mapStaffRow(row: StaffRow): StaffMember {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone ?? undefined,
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at,
    activeAssignments: 0,
    completedAssignments: 0,
    onTimeRate: 1,
  };
}

/**
 * Mengembalikan staf dari sesi Supabase yang sedang aktif, atau null bila belum
 * masuk atau akunnya bukan staf aktif (PRD 14 — autentikasi backend).
 */
export async function getStaffSession(): Promise<StaffMember | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("staff")
    .select("id, full_name, email, phone, role, is_active, created_at")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  return data ? mapStaffRow(data as StaffRow) : null;
}

/**
 * Staf yang sedang masuk. Mengalihkan ke halaman masuk bila sesi tidak ada
 * atau akunnya bukan staf aktif (PRD 7 — RBAC).
 */
export async function getCurrentStaff(): Promise<StaffMember> {
  const staff = await getStaffSession();
  if (!staff) redirect("/login");
  return staff;
}

export async function getStaffMembers(): Promise<StaffMember[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("staff")
    .select("id, full_name, email, phone, role, is_active, created_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data as StaffRow[]).map(mapStaffRow);
}

export async function getStaffById(id: string): Promise<StaffMember | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("staff")
    .select("id, full_name, email, phone, role, is_active, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapStaffRow(data as StaffRow) : undefined;
}

export async function getStaffIdByName(name: string): Promise<string | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("staff")
    .select("id")
    .eq("full_name", name)
    .maybeSingle();
  if (error) throw error;
  return (data as { id: string } | null)?.id;
}

/* --------------------------------- Pesanan ---------------------------------- */

interface OrderItemRow {
  id: string;
  order_id: string;
  service_id: string | null;
  package_id: string | null;
  service_name: string;
  package_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface OrderStatusLogRow {
  id: string;
  order_id: string;
  old_status: OrderStatus | null;
  new_status: OrderStatus;
  changed_by: string;
  customer_visible: boolean;
  notes: string | null;
  created_at: string;
}

interface OrderNoteRow {
  id: string;
  order_id: string;
  author_name: string;
  note: string;
  visibility: "internal" | "customer";
  created_at: string;
}

interface DocumentRow {
  id: string;
  order_id: string;
  document_type: DocumentType;
  original_filename: string;
  mime_type: string;
  file_size: number;
  version: number;
  visibility: "customer" | "internal";
  created_at: string;
}

interface OrderRow {
  id: string;
  order_number: string;
  customer_id: string;
  status: OrderStatus;
  subtotal: number;
  total_amount: number;
  customer_notes: string | null;
  deadline_at: string | null;
  assigned_staff_id: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  order_items?: OrderItemRow[];
  order_status_logs?: OrderStatusLogRow[];
  order_notes?: OrderNoteRow[];
  documents?: DocumentRow[];
}

/** Pilihan kolom pesanan beserta relasi anak (item, log status, catatan, dokumen). */
const ORDER_SELECT = `
  id, order_number, customer_id, status, subtotal, total_amount, customer_notes,
  deadline_at, assigned_staff_id, created_at, updated_at, completed_at,
  order_items ( id, order_id, service_id, package_id, service_name, package_name, quantity, unit_price, subtotal ),
  order_status_logs ( id, order_id, old_status, new_status, changed_by, customer_visible, notes, created_at ),
  order_notes ( id, order_id, author_name, note, visibility, created_at ),
  documents ( id, order_id, document_type, original_filename, mime_type, file_size, version, visibility, created_at )
`;

function mapItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    serviceId: row.service_id ?? "",
    packageId: row.package_id ?? "",
    serviceName: row.service_name,
    packageName: row.package_name,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
    subtotal: Number(row.subtotal),
  };
}

function mapStatusLog(row: OrderStatusLogRow): OrderStatusLog {
  return {
    id: row.id,
    orderId: row.order_id,
    oldStatus: row.old_status,
    newStatus: row.new_status,
    changedBy: row.changed_by,
    customerVisible: row.customer_visible,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

function mapOrderNote(row: OrderNoteRow): OrderNote {
  return {
    id: row.id,
    orderId: row.order_id,
    authorName: row.author_name,
    note: row.note,
    visibility: row.visibility,
    createdAt: row.created_at,
  };
}

function mapDocument(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    orderId: row.order_id,
    documentType: row.document_type,
    originalFilename: row.original_filename,
    mimeType: row.mime_type,
    fileSize: Number(row.file_size),
    version: row.version,
    visibility: row.visibility,
    createdAt: row.created_at,
  };
}

function mapOrder(row: OrderRow): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerId: row.customer_id,
    status: row.status,
    subtotal: Number(row.subtotal),
    totalAmount: Number(row.total_amount),
    customerNotes: row.customer_notes ?? undefined,
    deadlineAt: row.deadline_at ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at ?? undefined,
    assignedStaffId: row.assigned_staff_id ?? undefined,
    items: (row.order_items ?? []).map(mapItem),
    statusLogs: (row.order_status_logs ?? []).map(mapStatusLog),
    notes: (row.order_notes ?? []).map(mapOrderNote),
    documents: (row.documents ?? []).map(mapDocument),
  };
}

export async function getPlatformOrders(): Promise<Order[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as OrderRow[]).map(mapOrder);
}

export async function getPlatformOrderById(id: string): Promise<Order | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapOrder(data as unknown as OrderRow) : undefined;
}

export async function getOrdersByCustomer(customerId: string): Promise<Order[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as OrderRow[]).map(mapOrder);
}

export async function getOrdersByStaff(staffId: string): Promise<Order[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("assigned_staff_id", staffId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as OrderRow[]).map(mapOrder);
}

/* -------------------------------- Pembayaran -------------------------------- */

interface PaymentRow {
  id: string;
  order_id: string;
  payment_number: string;
  provider: string;
  provider_reference: string | null;
  payment_method: PaymentMethodType;
  amount: number;
  status: PaymentStatus;
  qr_code_url: string | null;
  expires_at: string | null;
  paid_at: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
  proof_uploaded: boolean;
  created_at: string;
}

const PAYMENT_SELECT =
  "id, order_id, payment_number, provider, provider_reference, payment_method, amount, status, qr_code_url, expires_at, paid_at, bank_name, bank_account_number, bank_account_name, proof_uploaded, created_at";

function mapPayment(row: PaymentRow): Payment {
  return {
    id: row.id,
    orderId: row.order_id,
    paymentNumber: row.payment_number,
    provider: row.provider,
    providerReference: row.provider_reference ?? undefined,
    paymentMethod: row.payment_method,
    amount: Number(row.amount),
    status: row.status,
    qrCodeUrl: row.qr_code_url ?? undefined,
    expiresAt: row.expires_at ?? undefined,
    paidAt: row.paid_at ?? undefined,
    createdAt: row.created_at,
    bankAccount:
      row.payment_method === "bank_transfer" && row.bank_account_number
        ? {
            bank: row.bank_name ?? "",
            accountNumber: row.bank_account_number,
            accountName: row.bank_account_name ?? "",
          }
        : undefined,
    proofUploaded: row.proof_uploaded,
  };
}

export async function getPlatformPayments(): Promise<Payment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(PAYMENT_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as PaymentRow[]).map(mapPayment);
}

export async function getPlatformPaymentById(id: string): Promise<Payment | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(PAYMENT_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapPayment(data as PaymentRow) : undefined;
}

interface GatewayCallbackRow {
  id: string;
  payment_id: string;
  event: string;
  status: GatewayCallback["status"];
  payload_summary: string;
  signature_valid: boolean;
  received_at: string;
}

export async function getGatewayCallbacks(paymentId: string): Promise<GatewayCallback[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payment_gateway_callbacks")
    .select("id, payment_id, event, status, payload_summary, signature_valid, received_at")
    .eq("payment_id", paymentId)
    .order("received_at", { ascending: false });
  if (error) throw error;
  return (data as GatewayCallbackRow[]).map((row) => ({
    id: row.id,
    paymentId: row.payment_id,
    event: row.event,
    status: row.status,
    payloadSummary: row.payload_summary,
    signatureValid: row.signature_valid,
    receivedAt: row.received_at,
  }));
}

/* --------------------------------- Pelanggan -------------------------------- */

interface CustomerRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  institution: string | null;
  status: CustomerAccountStatus;
  registered_at: string;
  last_order_at: string | null;
}

/**
 * Daftar pelanggan beserta agregasi jumlah pesanan dan total belanja (status
 * pembayaran `paid`). Agregasi dihitung di aplikasi dari data pesanan dan
 * pembayaran agar konsisten dengan aturan bisnis di UI.
 */
export async function getCustomerAccounts(): Promise<CustomerAccount[]> {
  const supabase = await createClient();
  const [customersResult, ordersResult, paymentsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name, email, phone, institution, status, registered_at, last_order_at")
      .order("registered_at", { ascending: false }),
    supabase.from("orders").select("id, customer_id, created_at"),
    supabase.from("payments").select("order_id, amount, status"),
  ]);

  if (customersResult.error) throw customersResult.error;
  if (ordersResult.error) throw ordersResult.error;
  if (paymentsResult.error) throw paymentsResult.error;

  const orders = (ordersResult.data ?? []) as {
    id: string;
    customer_id: string;
    created_at: string;
  }[];
  const payments = (paymentsResult.data ?? []) as {
    order_id: string;
    amount: number;
    status: PaymentStatus;
  }[];

  const paidByOrder = new Map<string, number>();
  for (const payment of payments) {
    if (payment.status === "paid") {
      paidByOrder.set(
        payment.order_id,
        (paidByOrder.get(payment.order_id) ?? 0) + Number(payment.amount),
      );
    }
  }

  return ((customersResult.data ?? []) as CustomerRow[]).map((row) => {
    const customerOrders = orders.filter((order) => order.customer_id === row.id);
    const totalSpent = customerOrders.reduce(
      (sum, order) => sum + (paidByOrder.get(order.id) ?? 0),
      0,
    );
    const lastOrderAt = customerOrders
      .map((order) => order.created_at)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

    return {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      institution: row.institution ?? undefined,
      status: row.status,
      registeredAt: row.registered_at,
      lastOrderAt,
      ordersCount: customerOrders.length,
      totalSpent,
    };
  });
}

export async function getCustomerAccountById(
  id: string,
): Promise<CustomerAccount | undefined> {
  const customers = await getCustomerAccounts();
  return customers.find((customer) => customer.id === id);
}

/**
 * Peta id pelanggan → nama tampilan. Dipakai tabel admin yang hanya perlu
 * menampilkan nama pelanggan untuk setiap baris pesanan/pembayaran tanpa
 * melakukan kueri berulang per baris.
 */
export async function getCustomerNameMap(): Promise<Record<string, string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("customers").select("id, full_name");
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const row of (data ?? []) as { id: string; full_name: string }[]) {
    map[row.id] = row.full_name;
  }
  return map;
}

/* ---------------------------------- Invoice --------------------------------- */

interface InvoiceRow {
  id: string;
  order_id: string;
  payment_id: string | null;
  invoice_number: string;
  amount: number;
  issued_at: string;
  due_at: string | null;
  status: Invoice["status"];
}

/** Invoice terkait sebuah pesanan (grafik & detail pembayaran admin). */
export async function getInvoiceByOrderId(
  orderId: string,
): Promise<Invoice | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("id, order_id, payment_id, invoice_number, amount, issued_at, due_at, status")
    .eq("order_id", orderId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapInvoiceRow(data as InvoiceRow) : undefined;
}

function mapInvoiceRow(row: InvoiceRow): Invoice {
  return {
    id: row.id,
    orderId: row.order_id,
    paymentId: row.payment_id ?? "",
    invoiceNumber: row.invoice_number,
    amount: Number(row.amount),
    issuedAt: row.issued_at,
    dueAt: row.due_at ?? "",
    status: row.status,
  };
}

export async function getCustomerNotes(customerId: string): Promise<CustomerNote[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customer_notes")
    .select("id, customer_id, author_name, note, created_at")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (
    data as {
      id: string;
      customer_id: string;
      author_name: string;
      note: string;
      created_at: string;
    }[]
  ).map((row) => ({
    id: row.id,
    customerId: row.customer_id,
    authorName: row.author_name,
    note: row.note,
    createdAt: row.created_at,
  }));
}

/* ------------------------------- Aktivitas ------------------------------ */

/**
 * Umpan aktivitas admin diturunkan dari log perubahan status pesanan dan catatan
 * pelanggan (tidak ada tabel audit terpisah pada skema saat ini).
 */
export async function getActivityFeed(): Promise<AdminActivityItem[]> {
  const supabase = await createClient();
  const [logsResult, notesResult] = await Promise.all([
    supabase
      .from("order_status_logs")
      .select("id, changed_by, new_status, created_at, orders ( order_number )")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("customer_notes")
      .select("id, author_name, note, created_at, customers ( full_name )")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (logsResult.error) throw logsResult.error;
  if (notesResult.error) throw notesResult.error;

  const logItems: AdminActivityItem[] = (
    (logsResult.data ?? []) as unknown as {
      id: string;
      changed_by: string;
      created_at: string;
      orders: { order_number: string } | null;
    }[]
  ).map((row) => ({
    id: `log-${row.id}`,
    actorName: row.changed_by,
    action: "memperbarui status pesanan",
    target: row.orders?.order_number ?? "—",
    createdAt: row.created_at,
  }));

  const noteItems: AdminActivityItem[] = (
    (notesResult.data ?? []) as unknown as {
      id: string;
      author_name: string;
      created_at: string;
      customers: { full_name: string } | null;
    }[]
  ).map((row) => ({
    id: `note-${row.id}`,
    actorName: row.author_name,
    action: "menambahkan catatan pelanggan",
    target: row.customers?.full_name ?? "—",
    createdAt: row.created_at,
  }));

  return [...logItems, ...noteItems]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);
}

/* ------------------------------- Notifikasi admin ------------------------------ */

interface StaffNotificationRow {
  id: string;
  category: AdminNotificationCategory;
  title: string;
  message: string;
  is_read: boolean;
  href: string | null;
  created_at: string;
}

export async function getAdminNotifications(): Promise<AdminNotificationItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("staff_notifications")
    .select("id, category, title, message, is_read, href, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as StaffNotificationRow[]).map((row) => ({
    id: row.id,
    category: row.category,
    title: row.title,
    message: row.message,
    isRead: row.is_read,
    href: row.href ?? undefined,
    createdAt: row.created_at,
  }));
}

export async function getUnreadAdminNotificationCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("staff_notifications")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);
  if (error) throw error;
  return count ?? 0;
}

/* ---------------------------------- Statistik ---------------------------------- */

const PROCESSING_STATUSES: OrderStatus[] = ["paid", "queued", "in_progress", "revision"];

const PENDING_PAYMENT_STATUSES: OrderStatus[] = [
  "pending",
  "waiting_payment",
  "payment_verification",
  "rejected",
];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Ringkasan agregat dashboard (PRD 6.1) dihitung dari pesanan & pembayaran nyata. */
export async function getAdminStats(): Promise<AdminStats> {
  const supabase = await createClient();
  const [ordersResult, paymentsResult] = await Promise.all([
    supabase.from("orders").select("status, created_at"),
    supabase.from("payments").select("amount, status"),
  ]);

  if (ordersResult.error) throw ordersResult.error;
  if (paymentsResult.error) throw paymentsResult.error;

  const orders = (ordersResult.data ?? []) as { status: OrderStatus; created_at: string }[];
  const payments = (paymentsResult.data ?? []) as { amount: number; status: PaymentStatus }[];
  const now = Date.now();

  return {
    totalRevenue: payments
      .filter((payment) => payment.status === "paid")
      .reduce((sum, payment) => sum + Number(payment.amount), 0),
    totalOrders: orders.length,
    newOrders: orders.filter((order) => now - new Date(order.created_at).getTime() <= WEEK_MS)
      .length,
    processing: orders.filter((order) => PROCESSING_STATUSES.includes(order.status)).length,
    completed: orders.filter((order) => order.status === "completed").length,
    pendingPayments: orders.filter((order) => PENDING_PAYMENT_STATUSES.includes(order.status))
      .length,
  };
}

/** Statistik performa staf dihitung dari pesanan yang ditugaskan (PRD 6.7). */
export async function getStaffStats(): Promise<StaffMember[]> {
  const supabase = await createClient();
  const [staffResult, ordersResult] = await Promise.all([
    supabase
      .from("staff")
      .select("id, full_name, email, phone, role, is_active, created_at")
      .order("created_at", { ascending: true }),
    supabase
      .from("orders")
      .select("assigned_staff_id, status, completed_at, deadline_at"),
  ]);

  if (staffResult.error) throw staffResult.error;
  if (ordersResult.error) throw ordersResult.error;

  const orders = (ordersResult.data ?? []) as {
    assigned_staff_id: string | null;
    status: OrderStatus;
    completed_at: string | null;
    deadline_at: string | null;
  }[];

  return (staffResult.data as StaffRow[]).map((row) => {
    const assigned = orders.filter((order) => order.assigned_staff_id === row.id);
    const completed = assigned.filter((order) => order.status === "completed");
    const onTime = completed.filter(
      (order) =>
        order.completed_at !== null &&
        order.deadline_at !== null &&
        new Date(order.completed_at).getTime() <= new Date(order.deadline_at).getTime(),
    );

    return {
      ...mapStaffRow(row),
      activeAssignments: assigned.filter((order) =>
        PROCESSING_STATUSES.includes(order.status),
      ).length,
      completedAssignments: completed.length,
      onTimeRate: completed.length > 0 ? onTime.length / completed.length : 1,
    };
  });
}
