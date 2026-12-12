import type { Metadata } from "next";
import { CheckCircle2, RotateCcw, ShieldCheck, Wallet } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPaymentsTable } from "@/components/admin/payments-table";
import { StatCard } from "@/components/dashboard/stat-card";
import { Alert } from "@/components/ui/alert";
import { hasPermission } from "@/lib/permissions";
import {
  getCurrentStaff,
  getCustomerAccountName,
  getPlatformOrders,
  getPlatformPayments,
} from "@/lib/data/admin";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pembayaran",
};

export default async function AdminPaymentsPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "payments.view")) {
    return <AccessDenied module="Pembayaran" />;
  }

  const payments = getPlatformPayments();
  const orders = getPlatformOrders();

  const orderNumbers: Record<string, string> = {};
  const customerNames: Record<string, string> = {};

  for (const order of orders) {
    orderNumbers[order.id] = order.orderNumber;
    customerNames[order.id] = getCustomerAccountName(order.customerId);
  }

  const totalReceived = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const waitingCount = payments.filter(
    (payment) => payment.status === "waiting_payment",
  ).length;
  const verificationCount = payments.filter(
    (payment) => payment.status === "verification",
  ).length;
  const refundedCount = payments.filter(
    (payment) => payment.status === "refunded",
  ).length;

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Pembayaran"
        description="Pantau transaksi pembayaran, verifikasi bukti transfer, dan pengembalian dana pelanggan."
      />

      <section
        aria-label="Ringkasan pembayaran"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total diterima"
          value={formatRupiah(totalReceived)}
          icon={CheckCircle2}
          tone="success"
          hint="Akumulasi pembayaran berstatus dibayar"
        />
        <StatCard
          label="Menunggu pembayaran"
          value={waitingCount}
          icon={Wallet}
          tone="warning"
          hint="Belum diselesaikan pelanggan"
        />
        <StatCard
          label="Menunggu verifikasi"
          value={verificationCount}
          icon={ShieldCheck}
          tone="secondary"
          hint="Bukti transfer perlu ditinjau"
        />
        <StatCard
          label="Dana dikembalikan"
          value={refundedCount}
          icon={RotateCcw}
          hint="Transaksi yang telah direfund"
        />
      </section>

      <Alert variant="info" title="Ekspor laporan belum aktif">
        Tombol ekspor CSV pada daftar di bawah akan aktif setelah integrasi
        penyimpanan laporan dan pembuatan berkas terhubung ke backend.
      </Alert>

      <AdminPaymentsTable
        payments={payments}
        orderNumbers={orderNumbers}
        customerNames={customerNames}
        canExport={hasPermission(staff.role, "payments.export")}
      />
    </div>
  );
}
