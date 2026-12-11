import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CreditCard, FileUp, ListChecks, UserPlus } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { orderSteps } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Cara Pemesanan",
  description:
    "Panduan langkah demi langkah memesan layanan akademik: memilih layanan, mengunggah dokumen, hingga menyelesaikan pembayaran melalui QRIS atau transfer bank.",
};

const highlights = [
  {
    icon: UserPlus,
    title: "Pesan tanpa akun",
    description:
      "Isi data pemesan saja. Akun pelanggan opsional dan hanya untuk menyimpan riwayat.",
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
            {orderSteps.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-base font-semibold text-foreground">Metode pembayaran</h2>
            <ul className="flex flex-col gap-3 text-sm text-muted">
              <li>
                <span className="font-medium text-foreground">QRIS otomatis.</span> Sistem
                membuat kode QR melalui payment gateway resmi dan memperbarui status
                setelah pembayaran tervalidasi.
              </li>
              <li>
                <span className="font-medium text-foreground">Transfer bank manual.</span>{" "}
                Anda menerima instruksi rekening, mengunggah bukti transfer, lalu finance
                memverifikasi sebelum status berubah.
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            <Alert variant="info" title="Harga final dihitung di server">
              Nominal harga dihitung ulang oleh server saat pesanan dibuat untuk mencegah
              perubahan harga dari sisi klien.
            </Alert>
            <div className="flex flex-wrap gap-3">
              <Link href="/layanan" className={buttonVariants({ size: "lg" })}>
                Mulai pilih layanan
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/faq" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Lihat FAQ
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </>
  );
}
