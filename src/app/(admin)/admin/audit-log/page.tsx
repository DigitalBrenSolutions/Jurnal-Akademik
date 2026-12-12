import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminAuditLogTable } from "@/components/admin/audit-log-table";
import { hasPermission } from "@/lib/permissions";
import { getAuditLogs, getCurrentStaff } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Audit Log",
};

export default async function AdminAuditLogPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "audit_logs.view")) {
    return <AccessDenied module="Audit Log" />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Audit Log"
        description="Catatan aktivitas penting: login/logout, perubahan harga, perubahan role, perubahan status pesanan, verifikasi pembayaran, penugasan staf, pengunduhan dokumen sensitif, penghapusan dokumen, dan perubahan konfigurasi (PRD 6.11)."
      />

      <AdminAuditLogTable entries={getAuditLogs()} />
    </div>
  );
}
