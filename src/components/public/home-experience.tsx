"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Lock,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { CategoryCard } from "@/components/services/category-card";
import { ServiceCard } from "@/components/services/service-card";
import { advantages, orderSteps } from "@/lib/data/content";
import { generalFaqs } from "@/lib/data/faqs";
import {
  countServicesByCategory,
  getActiveServices,
  getFeaturedServices,
  serviceCategories,
} from "@/lib/data/services";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const advantageIcons = [Workflow, ShieldCheck, Lock, Activity];

export function HomeExperience() {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const activeCategories = serviceCategories
    .filter((c) => c.isActive)
    .slice(0, 4);

  const featuredServices = (() => {
    const featured = getFeaturedServices();
    if (featured.length >= 3) return featured.slice(0, 3);
    return getActiveServices().slice(0, 3);
  })();

  const mainSteps = orderSteps.slice(0, 4);

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION (BIRU) */}
      <section className="relative overflow-hidden border-b border-blue-800 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <Container className="relative py-14 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            {/* Kolom Kiri: Editorial Headline & CTA */}
            <div className="flex flex-col items-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                Platform Layanan Akademik Terpadu
              </span>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                Pemeriksaan &amp; Pendampingan{" "}
                <span className="font-editorial font-bold text-sky-300">
                  Dokumen Akademik
                </span>{" "}
                Secara Online
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                {siteConfig.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/pesan"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-blue-900 shadow-lg shadow-blue-950/30 transition-all hover:bg-blue-50 hover:-translate-y-0.5"
                >
                  Mulai Pesan Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/layanan"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20"
                >
                  Jelajahi Layanan
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-blue-100">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-300" />
                  Bisa pesan tanpa buat akun
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-300" />
                  QRIS otomatis &amp; transfer bank
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-300" />
                  Dokumen tersimpan privat
                </span>
              </div>
            </div>

            {/* Kolom Kanan: Preview Panel Status & Pembayaran */}
            <div className="relative">
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[var(--shadow-elevated)] sm:p-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <FileCheck2 className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Contoh Pelacakan Pesanan
                      </p>
                      <p className="font-mono text-sm font-semibold text-slate-900">
                        ORD-20261211-0001
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    Realtime
                  </span>
                </div>

                <div className="mt-5 space-y-3.5">
                  {[
                    {
                      step: "Dokumen diterima & divalidasi",
                      time: "Tahap 01",
                      done: true,
                    },
                    {
                      step: "Pembayaran terverifikasi server",
                      time: "Tahap 02",
                      done: true,
                    },
                    {
                      step: "Proses pemeriksaan berlangsung",
                      time: "Tahap 03",
                      active: true,
                    },
                    {
                      step: "Laporan hasil siap diunduh",
                      time: "Tahap 04",
                      done: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border px-4 py-3 text-sm",
                        item.active
                          ? "border-blue-200 bg-blue-50/70"
                          : "border-slate-100 bg-slate-50/70",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "h-2.5 w-2.5 rounded-full",
                            item.done
                              ? "bg-blue-600"
                              : item.active
                                ? "bg-amber-500"
                                : "bg-slate-300",
                          )}
                        />
                        <span
                          className={cn(
                            "font-medium",
                            item.done || item.active
                              ? "text-slate-900"
                              : "text-slate-500",
                          )}
                        >
                          {item.step}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-slate-500">
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                  <div className="rounded-2xl bg-slate-50 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
                      <QrCode className="h-4 w-4 text-blue-600" />
                      Pembayaran
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      QRIS Otomatis
                    </p>
                    <p className="text-xs text-slate-500">
                      Transfer bank tersedia
                    </p>
                  </div>
                  <div className="rounded-2xl bg-amber-50/80 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      Transparansi
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      Harga Final Jelas
                    </p>
                    <p className="text-xs text-slate-600">
                      Dihitung di sisi server
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. KEUNGGULAN PLATFORM */}
      <section className="border-b border-border bg-white py-12 sm:py-14">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((adv, idx) => {
              const Icon = advantageIcons[idx % advantageIcons.length];
              return (
                <div
                  key={adv.title}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 transition-colors hover:border-blue-200 hover:bg-blue-50/30"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-800">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {adv.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {adv.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. KATEGORI LAYANAN (BIRU) */}
      <section className="bg-blue-50/80 py-16 sm:py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Kategori"
              title="Kategori layanan"
              accentWord="akademik"
              description="Pilih kategori yang paling sesuai dengan kebutuhan dokumen akademik Anda."
            />
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Lihat semua kategori
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {activeCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                serviceCount={countServicesByCategory(category.id)}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* 4. LAYANAN UNGGULAN */}
      <section className="border-y border-border bg-white py-16 sm:py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Layanan Unggulan"
              title="Layanan yang paling"
              accentWord="banyak dipilih"
              description="Harga dan paket ditampilkan langsung dari katalog sehingga selalu mengikuti data terbaru."
            />
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50"
            >
              Lihat semua layanan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => {
              const cat = serviceCategories.find(
                (c) => c.id === service.categoryId,
              );
              return (
                <ServiceCard
                  key={service.id}
                  service={service}
                  categoryName={cat?.name}
                />
              );
            })}
          </div>
        </Container>
      </section>

      {/* 5. CARA PEMESANAN (BIRU) */}
      <section className="bg-blue-50/80 py-16 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Cara Pemesanan"
                title="Alur pemesanan"
                accentWord="sederhana & jelas"
                description="Alur pemesanan dirancang terstruktur mulai dari pemilihan layanan hingga pembayaran tervalidasi, dengan perhitungan harga final di sisi server."
              />
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/cara-pemesanan"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  Lihat Panduan Lengkap
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pesan"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                >
                  Mulai Pesan
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {mainSteps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-6 shadow-xs"
                >
                  <span className="font-mono text-xs font-bold text-blue-700">
                    LANGKAH 0{index + 1}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 6. PELACAKAN PESANAN (PUTIH DENGAN KARTU BIRU GELAP) */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-blue-950 px-6 py-10 text-white shadow-xl sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                  <Search className="h-3.5 w-3.5" />
                  Pelacakan Pesanan
                </span>
                <h2 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
                  Pantau progres pesanan Anda{" "}
                  <span className="font-editorial font-bold text-blue-400">
                    secara transparan
                  </span>
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Setiap perubahan status pesanan tersimpan pada timeline yang dapat
                  Anda lihat. Pesan tanpa akun? Gunakan nomor pesanan atau tautan
                  aman yang dikirim ke email dan WhatsApp Anda.
                </p>
              </div>
              <div className="flex flex-col items-start gap-3 lg:items-end">
                <Link
                  href="/lacak"
                  className="inline-flex items-center gap-2 rounded-full bg-blue-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-all hover:bg-blue-400"
                >
                  Lacak Pesanan Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="font-mono text-xs text-slate-400">
                  Contoh nomor pesanan: ORD-20261211-0001
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="border-t border-border bg-white py-16 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <SectionHeading
                eyebrow="FAQ"
                title="Pertanyaan yang"
                accentWord="sering diajukan"
                description="Belum menemukan jawaban yang Anda cari? Lihat daftar pertanyaan lengkap atau hubungi tim kami."
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/faq"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Semua FAQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/kontak"
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                >
                  Hubungi Kami
                </Link>
              </div>
            </div>

            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/50">
              {generalFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question} className="px-5 py-4 sm:px-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm font-semibold text-slate-900 sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200",
                          isOpen && "rotate-180 text-blue-700",
                        )}
                      />
                    </button>
                    {isOpen ? (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* 8. FINAL CTA (BIRU) */}
      <section className="border-t border-blue-800 bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 py-16 text-white sm:py-20">
        <Container className="text-center">
          <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-200">
            Mulai Sekarang
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Siap memulai pesanan{" "}
            <span className="font-editorial font-bold text-sky-300">
              dokumen Anda?
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
            Pesan tanpa perlu membuat akun, pilih layanan, dan unggah dokumen Anda.
            Status dan hasil pesanan dikirim melalui tautan aman ke email dan
            WhatsApp Anda.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/pesan"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-blue-900 shadow-lg shadow-blue-950/30 transition-all hover:bg-blue-50"
            >
              Mulai Pesan Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Sudah Punya Akun
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
