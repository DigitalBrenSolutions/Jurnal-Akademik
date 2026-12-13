import type { Metadata } from "next";
import { CheckCircle2, UserCheck, Users, UserX } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminStaffManager } from "@/components/admin/staff-manager";
import { StatCard } from "@/components/dashboard/stat-card";
import { hasPermission } from "@/lib/permissions";
import {
  getCurrentStaff,
  getOrdersByStaff,
  getStaffStats,
} from "@/lib/data/admin";
import type { Order } from "@/types/order";

export const metadata: Metadata = {
  title: "Staf",
};

export default async function AdminStaffPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "staff.view")) {
    return <AccessDenied module="Staf" />;
  }

  const staffStats = await getStaffStats();
  const assignmentEntries = await Promise.all(
    staffStats.map(async (member) => [member.id, await getOrdersByStaff(member.id)] as const),
  );
  const assignments: Record<string, Order[]> = Object.fromEntries(assignmentEntries);

  const activeCount = staffStats.filter((member) => member.isActive).length;
  const inactiveCount = staffStats.filter((member) => !member.isActive).length;
  const completedCount = staffStats.reduce(
    (sum, member) => sum + member.completedAssignments,
    0,
  );

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Staf"
        description="Kelola akun staf, role, dan pantau performa penugasan sesuai PRD 6.7."
      />

      <section aria-label="Statistik staf" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total staf"
          value={staffStats.length}
          icon={Users}
          hint="Seluruh akun staf terdaftar"
        />
        <StatCard
          label="Staf aktif"
          value={activeCount}
          icon={UserCheck}
          tone="success"
          hint="Dapat menerima penugasan"
        />
        <StatCard
          label="Staf nonaktif"
          value={inactiveCount}
          icon={UserX}
          tone="warning"
          hint="Akses sementara dinonaktifkan"
        />
        <StatCard
          label="Pekerjaan selesai"
          value={completedCount}
          icon={CheckCircle2}
          tone="secondary"
          hint="Akumulasi pekerjaan tuntas"
        />
      </section>

      <AdminStaffManager
        staff={staffStats}
        assignments={assignments}
        currentStaffId={staff.id}
        canCreate={hasPermission(staff.role, "staff.create")}
        canUpdate={hasPermission(staff.role, "staff.update")}
        canDeactivate={hasPermission(staff.role, "staff.deactivate")}
      />
    </div>
  );
}
