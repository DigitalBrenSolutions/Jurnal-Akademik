import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentStaff, getUnreadAdminNotificationCount } from "@/lib/data/admin";

/**
 * Portal admin membaca sesi (cookie) di layout, sehingga tidak dapat
 * diprerender sebagai shell statis. Set `instant = false` agar segment ini
 * membiarkan render menunggu permintaan (PRD 14 — autentikasi).
 */
export const instant = false;

export const metadata: Metadata = {
  title: "Portal Admin",
  description:
    "Kelola pesanan, pembayaran, layanan, pelanggan, dan staf platform layanan akademik.",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [staff, unreadCount] = await Promise.all([
    getCurrentStaff(),
    getUnreadAdminNotificationCount(),
  ]);

  return (
    <AdminShell
      staffName={staff.fullName}
      staffEmail={staff.email}
      role={staff.role}
      unreadCount={unreadCount}
    >
      {children}
    </AdminShell>
  );
}
