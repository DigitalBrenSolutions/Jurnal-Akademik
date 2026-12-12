import type { Metadata } from "next";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Loader,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminOrdersTable } from "@/components/admin/orders-table";
import { StatCard } from "@/components/dashboard/stat-card";
import { hasPermission } from "@/lib/permissions";
import {
  getCurrentStaff,
  getCustomerAccountName,
  getPlatformOrders,
  getStaffMembers,
} from "@/lib/data/admin";
import type { OrderStatus } from "@/types/order";

export const metadata: Metadata = {
  title: "Pesanan",
};

/** Status yang dianggap masih diproses (PRD 6.1 — ringkasan dashboard). */
const IN_PROGRESS_STATUSES: OrderStatus[] = [
  "paid",
  "queued",
  "in_progress",
  "revision",
];

/** Status yang masih menunggu tindakan lanjutan dari tim admin. */
const NEEDS_ACTION_STATUSES: OrderStatus[] = [
  "pending",
  "waiting_payment",
  "payment_verification",
  "rejected",
];

export default async function AdminOrdersPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "orders.view")) {
    return <AccessDenied module="Pesanan" />;
  }

  const orders = getPlatformOrders();

  const customerNames: Record<string, string> = {};
  for (const order of orders) {
    customerNames[order.customerId] = getCustomerAccountName(order.customerId);
  }

  const total = orders.length;
  const inProgress = orders.filter((order) =>
    IN_PROGRESS_STATUSES.includes(order.status),
  ).length;
  const completed = orders.filter((order) => order.status === "completed").length;
  const needsAction = orders.filter((order) =>
    NEEDS_ACTION_STATUSES.includes(order.status),
  ).length;

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Pesanan"
        description="Kelola seluruh pesanan pelanggan: pantau status, tugaskan staf, dan tindak lanjuti pekerjaan."
      />

      <section
        aria-label="Ringkasan pesanan"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total pesanan"
          value={total}
          icon={ClipboardList}
          hint="Seluruh pesanan pada platform"
        />
        <StatCard
          label="Sedang diproses"
          value={inProgress}
          icon={Loader}
          tone="secondary"
          hint="Dibayar, antrean, dikerjakan, revisi"
        />
        <StatCard
          label="Selesai"
          value={completed}
          icon={CheckCircle2}
          tone="success"
          hint="Pesanan telah tuntas"
        />
        <StatCard
          label="Perlu tindakan"
          value={needsAction}
          icon={AlertTriangle}
          tone="warning"
          hint="Menunggu atau bermasalah pembayaran"
        />
      </section>

      <AdminOrdersTable
        orders={orders}
        staff={getStaffMembers()}
        customerNames={customerNames}
      />
    </div>
  );
}
