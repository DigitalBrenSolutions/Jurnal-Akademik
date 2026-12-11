import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { currentCustomer, getUnreadNotificationCount } from "@/lib/data/customer";

export const metadata: Metadata = {
  title: "Portal Pelanggan",
  description:
    "Kelola pesanan, pembayaran, dan dokumen layanan akademik Anda pada portal pelanggan.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      customerName={currentCustomer.fullName}
      customerEmail={currentCustomer.email}
      unreadCount={getUnreadNotificationCount()}
    >
      {children}
    </DashboardShell>
  );
}
