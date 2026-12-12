import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentStaff, getUnreadAdminNotificationCount } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Portal Admin",
  description:
    "Kelola pesanan, pembayaran, layanan, pelanggan, dan staf platform layanan akademik.",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await getCurrentStaff();

  return (
    <AdminShell
      staffName={staff.fullName}
      staffEmail={staff.email}
      role={staff.role}
      unreadCount={getUnreadAdminNotificationCount()}
    >
      {children}
    </AdminShell>
  );
}
