import type { Metadata } from "next";
import { CreditCard, FileUp, ListChecks, UserPlus } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { orderFlow } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Cara Pemesanan",
  description:
    "Panduan langkah demi langkah memesan layanan akademik: memilih layanan, mengunggah dokumen, hingga laporan hasil siap diunduh.",
};

const highlights = [
  {
    icon: UserPlus,
    title: "Pesan tanpa akun",
    description: "Cukup isi data pemesan, tanpa perlu membuat akun.",
  },
  {
    icon: ListChecks,
    title: "Pilih layanan & paket",
    description: "Tentukan layanan, paket, serta catatan kebutuhan Anda.",
  },
  {
    icon: FileUp,
    title: "Unggah dokumen",
    description: "Dokumen tersimpan pada penyimpanan privat yang aman.",
  },
  {
    icon: CreditCard,
    title: "Bayar",
    description: "QRIS otomatis atau transfer bank dengan verifikasi finance.",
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
          {highlights.map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-semibold text-foreground">{item.title}</h2>
              <p className="text-sm text-muted">{item.description}</p>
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
