import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { LegalContent } from "@/components/content/legal-content";
import { refundSections } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Kebijakan Refund",
  description:
    "Kebijakan pengembalian dana Academic Services Platform: kondisi yang dapat dan tidak dapat dipertimbangkan serta proses pengajuan.",
};

export default function KebijakanRefundPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Kebijakan Refund" }]}
        eyebrow="Legal"
        title="Kebijakan Refund"
        description="Pengembalian dana diproses melalui prosedur yang sah dan tercatat sebagai transaksi tersendiri."
      />
      <Container className="py-10 sm:py-12">
        <LegalContent sections={refundSections} />
      </Container>
    </>
  );
}
