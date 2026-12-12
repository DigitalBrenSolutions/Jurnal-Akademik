import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { orderFlow } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Cara Pemesanan",
  description:
    "Panduan langkah demi langkah memesan layanan akademik: memilih layanan, mengunggah dokumen, hingga laporan hasil siap diunduh.",
};

const stepsSummary = [
  {
    title: "Pilih layanan",
    description: "Tentukan layanan yang sesuai dengan kebutuhan dokumen Anda.",
  },
  {
    title: "Pilih paket",
    description: "Sesuaikan paket dengan estimasi waktu dan kebutuhan Anda.",
  },
  {
    title: "Unggah dokumen",
    description: "Unggah dokumen pada penyimpanan privat yang aman.",
  },
  {
    title: "Data pemesan & konfirmasi",
    description: "Isi data pemesan, tinjau harga final, lalu setujui ketentuan.",
  },
];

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
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stepsSummary.map((step, index) => (
            <div
              key={step.title}
              className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
            >
              <h2 className="text-base font-semibold text-foreground">{step.title}</h2>
              <span className="inline-flex w-fit items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                Tahap {String(index + 1).padStart(2, "0")}
              </span>
              <p className="text-sm text-muted">{step.description}</p>
            </div>
          ))}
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
      </Container>
    </>
  );
}
