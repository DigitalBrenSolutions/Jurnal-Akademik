import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Clock,
  FileText,
  Info,
  Sparkles,
  X,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { Alert } from "@/components/ui/alert";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import { ServiceCard } from "@/components/services/service-card";
import { ServiceIcon } from "@/components/services/service-icon";
import { formatRupiah } from "@/lib/format";
import { getCatalog, getServices } from "@/lib/data/catalog";
import { getServicePackages, getStartingPrice } from "@/lib/data/services";
import { pricingTypeLabel, type PricingType } from "@/types/catalog";

const unitLabel: Record<PricingType, string> = {
  fixed: "",
  per_page: " / halaman",
  per_word: " / kata",
  package: "",
  custom_quote: "",
};

function formatDuration(hours: number): string {
  if (hours < 24) return `${hours} jam`;
  return `${Math.round(hours / 24)} hari`;
}

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { services } = await getCatalog();
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return { title: "Layanan tidak ditemukan" };
  }

  return {
    title: service.name,
    description: service.shortDescription,
  };
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}

async function ServiceDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { services, categories } = await getCatalog();
  const service = services.find((item) => item.slug === slug);

  if (!service || !service.isActive) {
    notFound();
  }

  const category = categories.find((item) => item.id === service.categoryId);
  const packages = getServicePackages(service);
  const startingPrice = getStartingPrice(service);
  const isQuotation = service.pricingType === "custom_quote";
  const unit = unitLabel[service.pricingType];

  const relatedServices = services
    .filter((item) => item.categoryId === service.categoryId && item.id !== service.id)
    .slice(0, 3);

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="flex flex-col gap-5 py-10 sm:py-12">
          <Breadcrumbs
            items={[
              { label: "Beranda", href: "/" },
              { label: "Layanan", href: "/layanan" },
              { label: service.name },
            ]}
          />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <ServiceIcon slug={service.slug} className="h-5 w-5" />
                </span>
                {category ? (
                  <Link
                    href={`/layanan?kategori=${category.slug}`}
                    className="text-xs font-medium uppercase tracking-wide text-muted hover:text-secondary"
                  >
                    {category.name}
                  </Link>
                ) : null}
                {service.isPopular ? <Badge variant="secondary">Populer</Badge> : null}
                {service.isFeatured ? <Badge variant="primary">Unggulan</Badge> : null}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                {service.name}
              </h1>
              <p className="max-w-3xl text-sm text-muted sm:text-base">
                {service.shortDescription}
              </p>
            </div>
            <Link
              href="/login"
              className={buttonVariants({ size: "lg", className: "shrink-0" })}
            >
              Pesan layanan ini
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      <Container className="grid gap-10 py-10 sm:py-12 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-10">
          {/* Deskripsi */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Tentang layanan
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              {service.description}
            </p>
          </section>

          {/* Manfaat & batasan */}
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Sparkles className="h-4 w-4 text-success" aria-hidden="true" />
                Manfaat
              </h2>
              <ul className="flex flex-col gap-2">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex gap-2 text-sm text-muted">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <CircleAlert className="h-4 w-4 text-warning" aria-hidden="true" />
                Batasan layanan
              </h2>
              <ul className="flex flex-col gap-2">
                {service.limitations.map((limitation) => (
                  <li key={limitation} className="flex gap-2 text-sm text-muted">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                    <span>{limitation}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Paket */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">
                Paket dan harga
              </h2>
              <p className="text-sm text-muted">
                Harga akhir dihitung ulang oleh server saat pesanan dibuat.
              </p>
            </div>

            {packages.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex flex-col gap-1">
                      <h3 className="text-base font-semibold text-foreground">{pkg.name}</h3>
                      <p className="text-sm text-muted">{pkg.description}</p>
                    </div>
                    <p className="text-xl font-semibold text-foreground">
                      {formatRupiah(pkg.price)}
                      {unit ? <span className="text-sm font-normal text-muted">{unit}</span> : null}
                    </p>
                    <ul className="flex flex-col gap-2">
                      {pkg.features.map((feature) => (
                        <li key={feature} className="flex gap-2 text-sm text-muted">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-auto flex items-center gap-1.5 text-xs text-muted">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Estimasi pengerjaan {formatDuration(pkg.durationHours)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <Alert variant="info" title="Harga berdasarkan penawaran">
                Layanan ini menggunakan penawaran khusus. Tim kami akan menghubungi Anda
                dengan rincian penawaran setelah informasi kebutuhan diterima.
              </Alert>
            )}
          </section>

          {/* Persyaratan */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Yang perlu Anda siapkan
            </h2>
            <ul className="flex flex-col gap-2">
              {service.requirements.map((requirement) => (
                <li key={requirement} className="flex gap-2 text-sm text-muted sm:text-base">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                  <span>{requirement}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQ layanan */}
          {service.faqs.length > 0 ? (
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">
                Pertanyaan tentang layanan ini
              </h2>
              <Accordion items={service.faqs} />
            </section>
          ) : null}
        </div>

        {/* Sidebar */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted">
                {isQuotation ? "Harga" : `Mulai dari (${pricingTypeLabel[service.pricingType]})`}
              </span>
              <span className="text-2xl font-semibold text-foreground">
                {isQuotation ? "Penawaran khusus" : formatRupiah(startingPrice)}
                {!isQuotation && unit ? (
                  <span className="text-sm font-normal text-muted">{unit}</span>
                ) : null}
              </span>
            </div>

            <dl className="flex flex-col gap-3 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Estimasi pengerjaan</dt>
                <dd className="text-right font-medium text-foreground">
                  {service.estimatedDuration}
                </dd>
              </div>
              {category ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Kategori</dt>
                  <dd className="text-right font-medium text-foreground">{category.name}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Jenis harga</dt>
                <dd className="text-right font-medium text-foreground">
                  {pricingTypeLabel[service.pricingType]}
                </dd>
              </div>
            </dl>

            <Link
              href={`/pesan?layanan=${service.slug}`}
              className={buttonVariants({ size: "lg", className: "w-full" })}
            >
              Pesan sekarang
            </Link>
            <Link
              href="/cara-pemesanan"
              className={buttonVariants({ variant: "outline", className: "w-full" })}
            >
              Lihat cara pemesanan
            </Link>
          </div>

          <div className="flex gap-3 rounded-2xl border border-border bg-surface p-4 text-xs text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <p>
              Dokumen Anda disimpan pada penyimpanan privat dan hanya dapat diakses oleh
              pihak yang berwenang.
            </p>
          </div>
        </aside>
      </Container>

      {relatedServices.length > 0 ? (
        <section className="border-t border-border bg-surface py-12">
          <Container className="flex flex-col gap-6">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Layanan lain pada kategori ini
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map((item) => (
                <ServiceCard key={item.id} service={item} categoryName={category?.name} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
