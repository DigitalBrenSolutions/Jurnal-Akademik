import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { orderFlow } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Cara Pemesanan",
  description:
    "Panduan langkah demi langkah memesan layanan akademik: memilih layanan, mengunggah dokumen, hingga laporan hasil siap diunduh.",
};

export default function CaraPemesananPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Cara Pemesanan" }]}
        eyebrow="Panduan"
        title="Cara pemesanan"
        description="Alur pemesanan dirancang sederhana dan transparan. Setiap tahapan tercatat sehingga Anda dapat memantau progres pekerjaan."
      />

      <Container className="flex flex-col gap-12 py-10 sm:py-12">
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Langkah lengkap
            </h2>
            <p className="text-sm text-muted">
              Ikuti urutan berikut agar pesanan Anda dapat diproses tanpa kendala.
            </p>
          </div>
          <ol className="flex flex-col gap-4">
            {orderFlow.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                  <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                    Tahap {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="text-sm text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
      </Container>
    </>
  );
}
