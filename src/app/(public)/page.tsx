import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { CategoryCard } from "@/components/services/category-card";
import { ServiceCard } from "@/components/services/service-card";
import { generalFaqs } from "@/lib/data/faqs";
import { advantages, orderSteps } from "@/lib/data/content";
import {
  countServicesByCategory,
  getActiveServices,
  getFeaturedServices,
  serviceCategories,
} from "@/lib/data/services";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  description: siteConfig.description,
};

export default function HomePage() {
  const featuredServices = getFeaturedServices();
  const categories = serviceCategories.filter((category) => category.isActive);
  const totalServices = getActiveServices().length;

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-surface">
        <Container className="grid gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="flex flex-col justify-center gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">
                <Sparkles className="h-3.5 w-3.5" />
                Platform layanan akademik terintegrasi
              </Badge>
            </div>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Kelola pemeriksaan dan pendampingan dokumen akademik dalam satu platform
            </h1>
            <p className="max-w-xl text-base text-muted">
              Pilih layanan, unggah dokumen, bayar melalui QRIS otomatis atau transfer
              bank, lalu pantau progres pesanan Anda secara transparan hingga hasil
              dikirimkan.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/layanan"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                Jelajahi Layanan
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/cara-pemesanan"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Cara Pemesanan
              </Link>
            </div>
            <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
              <div>
                <dt className="label-micro text-muted">Layanan aktif</dt>
                <dd className="mt-2 text-3xl font-bold tabular-nums text-foreground">
                  {totalServices}
                </dd>
              </div>
              <div>
                <dt className="label-micro text-muted">Kategori</dt>
                <dd className="mt-2 text-3xl font-bold tabular-nums text-foreground">
                  {categories.length}
                </dd>
              </div>
              <div>
                <dt className="label-micro text-muted">Pembayaran</dt>
                <dd className="mt-2 text-3xl font-bold text-foreground">QRIS</dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center justify-center">
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
              <div className="accent-gradient h-1.5 w-full" aria-hidden="true" />
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="label-micro text-muted">Status pesanan</span>
                  <Badge variant="outline">Contoh tampilan</Badge>
                </div>
                <div className="mt-4 rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="label-micro text-muted">Nomor pesanan</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        ORD-20261211-0001
                      </p>
                    </div>
                    <Badge variant="success">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Dibayar
                    </Badge>
                  </div>
                  <div className="mt-4 space-y-3 border-t border-border pt-4">
                    {[
                      { label: "Pesanan dibuat", done: true },
                      { label: "Pembayaran terverifikasi", done: true },
                      { label: "Pengerjaan dokumen", done: true },
                      { label: "Hasil dikirim", done: false },
                    ].map((step) => (
                      <div key={step.label} className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full ${
                            step.done
                              ? "bg-success/10 text-success"
                              : "bg-muted-soft text-muted"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-sm text-foreground">{step.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted">
                    <Clock className="h-3.5 w-3.5" />
                    Estimasi selesai: 1 – 2 hari kerja
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Kategori layanan */}
      <section className="py-16">
        <Container className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Kategori"
            title="Kategori layanan"
            description="Pilih kategori yang paling sesuai dengan kebutuhan dokumen akademik Anda."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                serviceCount={countServicesByCategory(category.id)}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* Layanan unggulan */}
      <section className="border-y border-border bg-surface py-16">
        <Container className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Layanan unggulan"
              title="Layanan yang paling banyak dipilih"
              description="Harga dan paket ditampilkan dari katalog sehingga selalu mengikuti data terbaru."
            />
            <Link
              href="/layanan"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Lihat semua layanan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </Container>
      </section>

      {/* Cara pemesanan */}
      <section className="py-16">
        <Container className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Cara pemesanan"
            title="Empat langkah utama"
            description="Alur pemesanan dirancang sederhana, dengan perhitungan harga final di sisi server."
          />
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {orderSteps.slice(0, 4).map((step, index) => (
              <li key={step.title} className="flex flex-col gap-3 bg-surface p-6">
                <span className="label-micro text-secondary">
                  Langkah {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
          <Link
            href="/cara-pemesanan"
            className={buttonVariants({ variant: "ghost", size: "sm", className: "self-start" })}
          >
            Lihat panduan lengkap
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Container>
      </section>

      {/* Keunggulan */}
      <section className="border-y border-border bg-surface py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionHeading
            eyebrow="Keunggulan"
            title="Dirancang untuk operasional yang jelas"
            description="Setiap tahapan tercatat sehingga Anda dapat memantau pekerjaan dan pembayaran dengan tenang."
          />
          <div className="grid gap-5 sm:grid-cols-2">
            {advantages.map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-secondary">
                  <BadgeCheck className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="FAQ"
            title="Pertanyaan umum"
            description="Belum menemukan jawaban? Hubungi tim kami melalui halaman kontak."
          />
          <Accordion items={generalFaqs} />
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <Container>
          <div className="accent-gradient relative overflow-hidden rounded-3xl px-6 py-12 text-white sm:px-12">
            <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Siap memulai pesanan Anda?
                </h2>
                <p className="mt-3 text-white/85">
                  Pesan tanpa perlu membuat akun, pilih layanan, dan unggah
                  dokumen Anda. Status dan hasil pesanan dikirim melalui tautan
                  aman ke email dan WhatsApp Anda.
                </p>
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    Dokumen tersimpan privat
                  </li>
                  <li className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4" />
                    Status pesanan transparan
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/pesan"
                  className={buttonVariants({
                    variant: "primary",
                    size: "lg",
                    className: "bg-white text-foreground hover:bg-white/90",
                  })}
                >
                  Mulai pesan sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "border-white/50 bg-transparent text-white hover:bg-white/10",
                  })}
                >
                  Sudah punya akun
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
