import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi Pustakin: data yang dikumpulkan, penggunaannya, penyimpanan, dan hak Anda atas data pribadi.",
};

export default function KebijakanPrivasiPage() {
  return (
    <PageHeader
      breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Kebijakan Privasi" }]}
      eyebrow="Legal"
      title="Kebijakan Privasi"
      description="Kami menghargai privasi Anda. Dokumen dan data pribadi diperlakukan dengan kontrol akses dan pencatatan aktivitas."
    />
  );
}
