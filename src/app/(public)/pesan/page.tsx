import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Link2, MessageCircle, QrCode, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { OrderWizard } from "@/components/dashboard/order-wizard";
import { getActiveServices } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Buat Pesanan",
  description:
    "Pesan layanan akademik tanpa perlu membuat akun. Pilih layanan dan paket, unggah dokumen, lalu terima tautan aman berisi status dan hasil pesanan.",
};

const guestHighlights = [
  {
    icon: UserRoundCheck,
    title: "Tanpa akun",
    description:
      "Cukup isi data pemesan. Akun pelanggan bersifat opsional dan hanya untuk menyimpan riwayat pesanan.",
  },
  {
    icon: Link2,
    title: "Tautan aman",
    description:
      "Status dan hasil pesanan dibuka melalui tautan rahasia ber-token yang dikirim ke email dan WhatsApp Anda.",
  },
  {
    icon: QrCode,
    title: "Pembayaran QRIS",
    description:
      "Kode QRIS dibuat per pesanan. Status pembayaran diperbarui otomatis setelah gateway terhubung.",
  },
  {
    icon: MessageCircle,
    title: "Notifikasi WhatsApp",
    description:
      "Perubahan status dikirim otomatis melalui WhatsApp beserta tautan aman pesanan Anda.",
  },
];

function WizardFallback() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="h-6 w-full animate-pulse rounded bg-muted-soft" />
      <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted-soft" />
    </div>
  );
}

async function GuestOrderSection({
  searchParams,
}: {
  searchParams: Promise<{ layanan?: string }>;
}) {
  const { layanan } = await searchParams;
  const services = getActiveServices();
  const initialServiceSlug = services.find((service) => service.slug === layanan)?.slug ?? "";

  return <OrderWizard services={services} variant="guest" initialServiceSlug={initialServiceSlug} />;
}

export default function PesanPage({
  searchParams,
}: {
  searchParams: Promise<{ layanan?: string }>;
}) {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Buat Pesanan" }]}
        eyebrow="Pemesanan"
        title="Buat pesanan"
        description="Pesan layanan akademik tanpa perlu membuat akun. Harga final dihitung ulang oleh server sebelum pesanan dibuat."
      />

      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Suspense fallback={<WizardFallback />}>
            <GuestOrderSection searchParams={searchParams} />
          </Suspense>

          <aside className="flex flex-col gap-5">
            {guestHighlights.map((item) => (
              <Card key={item.title}>
                <CardHeader className="flex-row items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted">{item.description}</p>
                </CardContent>
              </Card>
            ))}

            <Alert variant="info" title="Integrasi belum aktif">
              Pembuatan pesanan, kode QRIS otomatis, dan notifikasi WhatsApp
              memerlukan backend serta onboarding payment gateway dan WhatsApp
              Cloud API. Pada tahap pengembangan ini formulir memvalidasi data
              Anda, namun pesanan belum tersimpan.
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-muted" aria-hidden="true" />
                  Sudah punya pesanan?
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm text-muted">
                  Buka status pesanan Anda menggunakan tautan aman yang Anda terima.
                </p>
                <Link
                  href="/lacak"
                  className={buttonVariants({ variant: "outline", className: "w-full" })}
                >
                  Lacak pesanan
                </Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </Container>
    </>
  );
}
