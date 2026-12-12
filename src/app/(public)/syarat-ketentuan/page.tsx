import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan layanan Pustakin, termasuk kewajiban pelanggan dan batasan tanggung jawab.",
};

export default function SyaratKetentuanPage() {
  return (
    <PageHeader
      breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Syarat & Ketentuan" }]}
      eyebrow="Legal"
      title="Syarat & Ketentuan"
      description="Dengan menggunakan layanan ini, Anda menyetujui ketentuan yang berlaku berikut."
    />
  );
}
