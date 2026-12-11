import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { LegalContent } from "@/components/content/legal-content";
import { aboutSections, aboutValues } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Academic Services Platform adalah platform digital untuk mengelola layanan pemeriksaan dan pendampingan dokumen akademik secara online.",
};

export default function TentangPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Tentang" }]}
        eyebrow="Tentang"
        title="Tentang Academic Services"
        description="Kami membantu mahasiswa dan peneliti mengelola kebutuhan pemeriksaan serta pendampingan dokumen akademik melalui satu platform yang transparan."
      />

      <Container className="flex flex-col gap-12 py-10 sm:py-12">
        <div className="grid gap-5 sm:grid-cols-3">
          {aboutValues.map((value) => (
            <div
              key={value.title}
              className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
            >
              <h2 className="text-base font-semibold text-foreground">{value.title}</h2>
              <p className="text-sm text-muted">{value.description}</p>
            </div>
          ))}
        </div>

        <LegalContent sections={aboutSections} />

        <div className="flex flex-wrap gap-3 border-t border-border pt-8">
          <Link href="/layanan" className={buttonVariants({ size: "lg" })}>
            Lihat katalog layanan
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/kontak" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Hubungi kami
          </Link>
        </div>
      </Container>
    </>
  );
}
