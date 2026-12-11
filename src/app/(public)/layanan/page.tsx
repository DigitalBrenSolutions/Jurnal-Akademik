import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { CatalogView } from "@/components/services/catalog-view";
import { getActiveServices, serviceCategories } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Katalog Layanan",
  description:
    "Jelajahi katalog layanan pemeriksaan dokumen, penyuntingan, konsultasi akademik, dan pendampingan publikasi beserta estimasi harga dan waktu pengerjaan.",
};

function CatalogFallback() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-56 animate-pulse rounded-2xl border border-border bg-muted-soft"
        />
      ))}
    </div>
  );
}

async function CatalogSection({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;

  const services = getActiveServices();
  const categories = serviceCategories.filter((category) => category.isActive);
  const initialCategorySlug = categories.find((category) => category.slug === kategori)?.slug;

  return (
    <CatalogView
      services={services}
      categories={categories}
      initialCategorySlug={initialCategorySlug}
    />
  );
}

export default function LayananPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Layanan" }]}
        eyebrow="Katalog"
        title="Layanan akademik"
        description="Pilih layanan yang sesuai dengan kebutuhan dokumen Anda. Gunakan pencarian dan filter untuk mempersempit pilihan berdasarkan kategori atau jenis harga."
      />
      <Container className="py-10 sm:py-12">
        <Suspense fallback={<CatalogFallback />}>
          <CatalogSection searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
