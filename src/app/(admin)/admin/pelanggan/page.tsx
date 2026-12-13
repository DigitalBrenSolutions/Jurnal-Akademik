import type { Metadata } from "next";
import { UserCheck, UserPlus, UserX, Users } from "lucide-react";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AdminCustomersTable } from "@/components/admin/customers-table";
import { StatCard } from "@/components/dashboard/stat-card";
import { getCurrentStaff, getCustomerAccounts } from "@/lib/data/admin";
import { hasPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Pelanggan",
  description: "Daftar akun pelanggan beserta status, aktivitas, dan nilai transaksi.",
};

export default async function AdminCustomersPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "customers.view")) {
    return <AccessDenied module="Pelanggan" />;
  }

  const customers = await getCustomerAccounts();
  const activeCount = customers.filter((customer) => customer.status === "active").length;
  const suspendedCount = customers.filter(
    (customer) => customer.status === "suspended",
  ).length;
  const pendingCount = customers.filter((customer) => customer.status === "pending").length;

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Pelanggan"
        description="Kelola akun pelanggan, pantau status keanggotaan, dan tinjau nilai transaksi."
      />

      <section
        aria-label="Statistik pelanggan"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total pelanggan"
          value={customers.length}
          icon={Users}
          hint="Seluruh akun terdaftar"
        />
        <StatCard
          label="Aktif"
          value={activeCount}
          icon={UserCheck}
          tone="success"
          hint="Akun aktif dan dapat bertransaksi"
        />
        <StatCard
          label="Ditangguhkan"
          value={suspendedCount}
          icon={UserX}
          tone="warning"
          hint="Akun ditangguhkan sementara"
        />
        <StatCard
          label="Menunggu verifikasi"
          value={pendingCount}
          icon={UserPlus}
          tone="secondary"
          hint="Menunggu verifikasi akun"
        />
      </section>

      <AdminCustomersTable customers={customers} />
    </div>
  );
}
