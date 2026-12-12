import type { Metadata } from "next";
import { Boxes, CheckCircle2, Layers, Package } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminServicesManager } from "@/components/admin/services-manager";
import { StatCard } from "@/components/dashboard/stat-card";
import { Alert } from "@/components/ui/alert";
import { hasPermission } from "@/lib/permissions";
import { getCurrentStaff } from "@/lib/data/admin";
import { services, serviceCategories } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Layanan",
};

export default async function AdminServicesPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "services.view")) {
    return <AccessDenied module="Layanan" />;
  }

  const canManage = hasPermission(staff.role, "services.update");
  const activeCount = services.filter((service) => service.isActive).length;
  const packageCount = services.reduce(
    (sum, service) => sum + service.packages.length,
    0,
  );

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Layanan"
        description="Kelola katalog layanan: layanan, kategori, paket, harga, durasi pengerjaan, dan status aktivasi."
      />

      <section
        aria-label="Ringkasan katalog layanan"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total layanan"
          value={services.length}
          icon={Boxes}
          hint="Seluruh layanan pada katalog"
        />
        <StatCard
          label="Layanan aktif"
          value={activeCount}
          icon={CheckCircle2}
          tone="success"
          hint="Tampil pada katalog publik"
        />
        <StatCard
          label="Kategori"
          value={serviceCategories.length}
          icon={Layers}
          tone="secondary"
          hint="Pengelompokan layanan"
        />
        <StatCard
          label="Paket"
          value={packageCount}
          icon={Package}
          hint="Total paket pada seluruh layanan"
        />
      </section>

      <Alert variant="info" title="Data katalog masih berupa contoh">
        Harga, paket, dan estimasi di bawah berasal dari data contoh dan wajib
        diganti dengan harga yang dimasukkan admin sebelum produksi (PRD 20.3).
      </Alert>

      <AdminServicesManager
        categories={serviceCategories}
        services={services}
        canManage={canManage}
      />
    </div>
  );
}
