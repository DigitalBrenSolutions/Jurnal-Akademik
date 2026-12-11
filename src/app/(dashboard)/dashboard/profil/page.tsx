import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { ProfileForms } from "@/components/dashboard/profile-forms";
import { currentCustomer } from "@/lib/data/customer";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Profil",
  description: "Kelola data profil, kata sandi, dan preferensi notifikasi akun Anda.",
};

export default function ProfilPage() {
  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Profil"
        description={`Akun terdaftar sejak ${formatDate(currentCustomer.createdAt)}.`}
      />
      <ProfileForms profile={currentCustomer} />
    </div>
  );
}
