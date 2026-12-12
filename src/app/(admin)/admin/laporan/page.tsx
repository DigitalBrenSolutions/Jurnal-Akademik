import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminReportsView } from "@/components/admin/reports-view";
import { hasPermission } from "@/lib/permissions";
import {
  getCurrentStaff,
  getCustomerAccounts,
  getPlatformOrders,
  getPlatformPayments,
  getStaffStats,
} from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Laporan",
};

export default async function AdminReportsPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "reports.view")) {
    return <AccessDenied module="Laporan" />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Laporan"
        description="Analisis pendapatan, layanan terpopuler, performa staf, dan pelanggan teratas berdasarkan rentang waktu."
      />

      <AdminReportsView
        orders={getPlatformOrders()}
        payments={getPlatformPayments()}
        customers={getCustomerAccounts()}
        staff={getStaffStats()}
        canExport={hasPermission(staff.role, "reports.export")}
      />
    </div>
  );
}
