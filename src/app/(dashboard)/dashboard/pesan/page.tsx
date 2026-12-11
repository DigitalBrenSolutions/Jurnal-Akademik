import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { OrderWizard } from "@/components/dashboard/order-wizard";
import { getActiveServices } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Buat Pesanan",
  description:
    "Buat pesanan layanan akademik: pilih layanan dan paket, unggah dokumen, lalu konfirmasi pesanan dengan harga yang dihitung server.",
};

export default function BuatPesananPage() {
  const services = getActiveServices();

  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Buat pesanan"
        description="Ikuti tahapan berikut untuk membuat pesanan layanan akademik. Harga final dihitung ulang oleh server sebelum pesanan dibuat."
      />
      <OrderWizard services={services} />
    </div>
  );
}
