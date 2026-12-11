"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ServiceCard } from "@/components/services/service-card";
import { getStartingPrice } from "@/lib/data/services";
import { pricingTypeLabel, type PricingType, type Service, type ServiceCategory } from "@/types/catalog";

type SortOption = "terbaru" | "termurah" | "termahal" | "nama";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "terbaru", label: "Terbaru" },
  { value: "termurah", label: "Harga terendah" },
  { value: "termahal", label: "Harga tertinggi" },
  { value: "nama", label: "Nama A–Z" },
];

export function CatalogView({
  services,
  categories,
  initialCategorySlug,
}: {
  services: Service[];
  categories: ServiceCategory[];
  initialCategorySlug?: string;
}) {
  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug ?? "all");
  const [pricingType, setPricingType] = useState<PricingType | "all">("all");
  const [sort, setSort] = useState<SortOption>("terbaru");

  const categoryNameById = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  const pricingTypes = useMemo(
    () => Array.from(new Set(services.map((service) => service.pricingType))),
    [services],
  );

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    const result = services.filter((service) => {
      const category = categories.find((item) => item.id === service.categoryId);
      const matchesKeyword =
        keyword.length === 0 ||
        service.name.toLowerCase().includes(keyword) ||
        service.shortDescription.toLowerCase().includes(keyword);
      const matchesCategory =
        categorySlug === "all" || category?.slug === categorySlug;
      const matchesPricing =
        pricingType === "all" || service.pricingType === pricingType;

      return matchesKeyword && matchesCategory && matchesPricing;
    });

    return [...result].sort((a, b) => {
      switch (sort) {
        case "termurah":
          return getStartingPrice(a) - getStartingPrice(b);
        case "termahal":
          return getStartingPrice(b) - getStartingPrice(a);
        case "nama":
          return a.name.localeCompare(b.name, "id");
        default:
          return a.sortOrder - b.sortOrder;
      }
    });
  }, [services, categories, query, categorySlug, pricingType, sort]);

  const hasFilter =
    query.trim().length > 0 || categorySlug !== "all" || pricingType !== "all";

  const resetFilters = () => {
    setQuery("");
    setCategorySlug("all");
    setPricingType("all");
    setSort("terbaru");
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        role="search"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau deskripsi layanan"
            aria-label="Cari layanan"
            className="pl-9"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-kategori" className="text-xs font-medium text-muted">
              Kategori
            </label>
            <select
              id="filter-kategori"
              value={categorySlug}
              onChange={(event) => setCategorySlug(event.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="all">Semua kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-jenis" className="text-xs font-medium text-muted">
              Jenis layanan
            </label>
            <select
              id="filter-jenis"
              value={pricingType}
              onChange={(event) =>
                setPricingType(event.target.value as PricingType | "all")
              }
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="all">Semua jenis</option>
              {pricingTypes.map((type) => (
                <option key={type} value={type}>
                  {pricingTypeLabel[type]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-urut" className="text-xs font-medium text-muted">
              Urutkan
            </label>
            <select
              id="filter-urut"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <SlidersHorizontal className="h-4 w-4" />
            {filtered.length} dari {services.length} layanan
          </p>
          {hasFilter ? (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-4 w-4" />
              Reset filter
            </Button>
          ) : null}
        </div>
      </form>

      {filtered.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              categoryName={categoryNameById.get(service.categoryId)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <Search className="h-8 w-8 text-muted" />
          <h3 className="text-base font-semibold text-foreground">
            Layanan tidak ditemukan
          </h3>
          <p className="max-w-sm text-sm text-muted">
            Tidak ada layanan yang sesuai dengan filter Anda. Coba ubah kata kunci
            atau reset filter untuk melihat semua layanan.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            Reset filter
          </Button>
        </div>
      )}
    </div>
  );
}
