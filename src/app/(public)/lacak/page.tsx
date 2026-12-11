import type { Metadata } from "next";
import Link from "next/link";
import { Link2, MailCheck, MessageCircle, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { TrackingForm } from "@/components/guest/tracking-form";

export const metadata: Metadata = {
  title: "Lacak Pesanan",
  description:
    "Buka status dan hasil pesanan menggunakan tautan aman ber-token yang dikirim ke email dan WhatsApp Anda.",
};

const steps = [
  {
    icon: MailCheck,
    title: "Terima tautan",
    description:
      "Setelah pesanan dibuat, sistem mengirim tautan aman ber-token ke email dan WhatsApp yang Anda isi.",
  },
  {
    icon: Link2,
    title: "Buka tautan",
    description:
      "Tautan langsung membuka status pesanan Anda. Bila token dimasukkan manual, gunakan token pada akhir tautan.",
  },
  {
    icon: ShieldCheck,
    title: "Pantau tanpa akun",
    description:
      "Anda dapat memantau status, instruksi pembayaran, dan hasil pekerjaan tanpa membuat akun.",
  },
];

export default function LacakPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Lacak Pesanan" }]}
        eyebrow="Pelacakan"
        title="Lacak pesanan Anda"
        description="Masukkan token tautan aman untuk membuka status dan hasil pesanan tanpa perlu masuk ke akun."
      />

      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-muted" aria-hidden="true" />
                Buka dengan token
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <TrackingForm />
              <Alert variant="info" title="Belum menerima tautan?">
                Notifikasi otomatis melalui WhatsApp memerlukan onboarding WhatsApp
                Cloud API dan belum aktif pada tahap pengembangan ini. Hubungi tim
                kami bila Anda belum menerima tautan pesanan.
              </Alert>
              <div className="flex flex-wrap gap-3 border-t border-border pt-5">
                <Link href="/pesan" className={buttonVariants()}>
                  Buat pesanan baru
                </Link>
                <Link href="/kontak" className={buttonVariants({ variant: "outline" })}>
                  Hubungi tim
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-5">
            {steps.map((step) => (
              <div
                key={step.title}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-semibold text-foreground">{step.title}</h2>
                  <p className="text-sm text-muted">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
