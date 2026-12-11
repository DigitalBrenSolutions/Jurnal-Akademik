import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { faqGroups } from "@/lib/data/faqs";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Pertanyaan yang sering diajukan tentang layanan, pembayaran, dokumen, dan pesanan pada Academic Services Platform.",
};

export default function FaqPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "FAQ" }]}
        eyebrow="Bantuan"
        title="Pertanyaan yang sering diajukan"
        description="Jawaban atas pertanyaan umum seputar layanan, pembayaran, dokumen, dan pesanan."
      />

      <Container className="flex flex-col gap-10 py-10 sm:py-12">
        {faqGroups.map((group) => (
          <section key={group.id} className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">{group.title}</h2>
            <Accordion items={group.items} />
          </section>
        ))}

        <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-foreground">
              Belum menemukan jawaban?
            </h2>
            <p className="text-sm text-muted">
              Tim kami siap membantu melalui halaman kontak.
            </p>
          </div>
          <Link href="/kontak" className={buttonVariants({ size: "lg", className: "shrink-0" })}>
            Hubungi kami
          </Link>
        </div>
      </Container>
    </>
  );
}
