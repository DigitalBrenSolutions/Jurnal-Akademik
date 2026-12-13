import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminNotificationsView } from "@/components/admin/notifications-view";
import { Badge } from "@/components/ui/badge";
import { hasPermission } from "@/lib/permissions";
import {
  getAdminNotifications,
  getCurrentStaff,
  getUnreadAdminNotificationCount,
} from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Notifikasi",
};

export default async function AdminNotificationsPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "dashboard.view")) {
    return <AccessDenied module="Notifikasi" />;
  }

  const [unreadCount, notifications] = await Promise.all([
    getUnreadAdminNotificationCount(),
    getAdminNotifications(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Notifikasi"
        description="Pusat notifikasi admin mencakup tujuh kategori: pesanan masuk, pembayaran diterima, pembayaran gagal, deadline mendekat, membutuhkan tindakan, penugasan baru, dan pekerjaan selesai (PRD 6.9)."
        action={
          <Badge variant={unreadCount > 0 ? "danger" : "neutral"}>
            {unreadCount} belum dibaca
          </Badge>
        }
      />

      <AdminNotificationsView notifications={notifications} />
    </div>
  );
}
