import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { LegalContent } from "@/components/content/legal-content";
import { termsSections } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan layanan Academic Services Platform, termasuk kewajiban pelanggan dan batasan tanggung jawab.",
};

export default function SyaratKetentuanPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Syarat & Ketentuan" }]}
        eyebrow="Legal"
        title="Syarat & Ketentuan"
        description="Dengan menggunakan layanan ini, Anda menyetujui ketentuan yang berlaku berikut."
      />
      <Container className="py-10 sm:py-12">
        <LegalContent sections={termsSections} />
      </Container>
    </>
  );
}
