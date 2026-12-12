import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminSettingsForms } from "@/components/admin/settings-forms";
import { hasPermission } from "@/lib/permissions";
import { getCurrentStaff } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Pengaturan",
};

export default async function AdminSettingsPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "settings.view")) {
    return <AccessDenied module="Pengaturan" />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Pengaturan"
        description="Konfigurasi umum, branding, beranda, kontak, pembayaran, notifikasi, SEO, legal, keamanan, dan penyimpanan sesuai PRD 6.10."
      />

      <AdminSettingsForms
        canUpdate={hasPermission(staff.role, "settings.update")}
      />
    </div>
  );
}
