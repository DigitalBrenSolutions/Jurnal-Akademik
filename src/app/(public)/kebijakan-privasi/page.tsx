import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { LegalContent } from "@/components/content/legal-content";
import { privacySections } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi Academic Services Platform: data yang dikumpulkan, penggunaannya, penyimpanan, dan hak Anda atas data pribadi.",
};

export default function KebijakanPrivasiPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Kebijakan Privasi" }]}
        eyebrow="Legal"
        title="Kebijakan Privasi"
        description="Kami menghargai privasi Anda. Dokumen dan data pribadi diperlakukan dengan kontrol akses dan pencatatan aktivitas."
      />
      <Container className="py-10 sm:py-12">
        <LegalContent sections={privacySections} />
      </Container>
    </>
  );
}
