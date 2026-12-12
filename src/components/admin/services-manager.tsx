"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { updateService } from "@/app/actions/catalog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import {
  pricingTypeLabel,
  type Service,
  type ServiceCategory,
} from "@/types/catalog";
import { formatRupiah } from "@/lib/format";

export function AdminServicesManager({
  categories,
  services,
  canManage,
}: {
  categories: ServiceCategory[];
  services: Service[];
  canManage: boolean;
}) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const category of categories) {
      map[category.id] = category.name;
    }
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return services.filter((service) => {
      const matchesCategory =
        categoryId === "all" || service.categoryId === categoryId;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        service.name.toLowerCase().includes(normalizedQuery) ||
        service.slug.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [services, query, categoryId]);

  const resetFilters = () => {
    setQuery("");
    setCategoryId("all");
  };

  const hasFilter = query.length > 0 || categoryId !== "all";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="layanan-cari">Cari layanan</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="layanan-cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nama atau slug layanan"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="layanan-kategori">Kategori</Label>
          <select
            id="layanan-kategori"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {services.length} layanan.
        </p>
        {hasFilter ? (
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-medium text-secondary hover:underline"
          >
            Atur ulang filter
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Tidak ada layanan yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {filtered.map((service) => (
            <li key={service.id}>
              <ServiceCard
                service={service}
                categoryName={categoryNameById[service.categoryId] ?? "—"}
                canManage={canManage}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ServiceCard({
  service,
  categoryName,
  canManage,
}: {
  service: Service;
  categoryName: string;
  canManage: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <CardTitle>{service.name}</CardTitle>
            <p className="text-xs text-muted">
              {categoryName} · {service.slug}
            </p>
          </div>
          {service.isActive ? (
            <Badge variant="success">Aktif</Badge>
          ) : (
            <Badge variant="neutral">Nonaktif</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted">Tipe harga</dt>
            <dd className="font-medium text-foreground">
              {pricingTypeLabel[service.pricingType]}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted">Harga dasar</dt>
            <dd className="font-medium text-foreground">
              {service.pricingType === "custom_quote"
                ? "Penawaran khusus"
                : formatRupiah(service.basePrice)}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted">Estimasi pengerjaan</dt>
            <dd className="font-medium text-foreground">
              {service.estimatedDuration}
            </dd>
          </div>
        </dl>

        {service.packages.length === 0 ? (
          <p className="text-sm text-muted">Belum ada paket untuk layanan ini.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 pr-3 font-medium">Paket</th>
                  <th className="py-2 pr-3 text-right font-medium">Harga</th>
                  <th className="py-2 pr-3 font-medium">Durasi</th>
                  <th className="py-2 pl-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {service.packages.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="border-b border-border/70 last:border-0"
                  >
                    <td className="py-3 pr-3 font-medium text-foreground">
                      {pkg.name}
                    </td>
                    <td className="py-3 pr-3 text-right text-foreground">
                      {pkg.price > 0 ? formatRupiah(pkg.price) : "—"}
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {pkg.durationHours} jam
                    </td>
                    <td className="py-3 pl-3">
                      {pkg.isActive ? (
                        <Badge variant="success">Aktif</Badge>
                      ) : (
                        <Badge variant="neutral">Nonaktif</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canManage ? (
          <ServiceManageForm service={service} />
        ) : (
          <p className="text-sm text-muted">
            Role Anda tidak memiliki izin untuk mengubah katalog layanan.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ServiceManageForm({ service }: { service: Service }) {
  const [basePrice, setBasePrice] = useState(String(service.basePrice));
  const [duration, setDuration] = useState(service.estimatedDuration);
  const [activation, setActivation] = useState(
    service.isActive ? "active" : "non-active",
  );
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = () => {
    const parsed = Number(basePrice);

    if (basePrice.trim().length === 0 || !Number.isInteger(parsed) || parsed < 0) {
      setError("Harga dasar harus berupa angka bulat yang valid dan tidak negatif.");
      setSaved(false);
      return;
    }
    if (duration.trim().length === 0) {
      setError("Estimasi pengerjaan wajib diisi.");
      setSaved(false);
      return;
    }

    setError("");
    setSaved(false);

    startTransition(async () => {
      const result = await updateService({
        id: service.id,
        basePrice: parsed,
        estimatedDuration: duration.trim(),
        isActive: activation === "active",
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSaved(true);
      router.refresh();
    });
  };

  return (
    <details className="rounded-xl border border-border">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-foreground">
        Kelola layanan
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`base-price-${service.id}`}>Harga dasar (Rp)</Label>
            <Input
              id={`base-price-${service.id}`}
              type="number"
              min={0}
              value={basePrice}
              onChange={(event) => {
                setBasePrice(event.target.value);
                setError("");
                setSaved(false);
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`duration-${service.id}`}>Estimasi pengerjaan</Label>
            <Input
              id={`duration-${service.id}`}
              type="text"
              value={duration}
              onChange={(event) => {
                setDuration(event.target.value);
                setError("");
                setSaved(false);
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`activation-${service.id}`}>Status aktivasi</Label>
            <select
              id={`activation-${service.id}`}
              value={activation}
              onChange={(event) => {
                setActivation(event.target.value);
                setSaved(false);
              }}
              className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="active">Aktif</option>
              <option value="non-active">Nonaktif</option>
            </select>
          </div>
        </div>

        {error ? <p className="text-xs text-danger">{error}</p> : null}

        <div>
          <Button variant="primary" onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Menyimpan…" : "Simpan perubahan"}
          </Button>
        </div>

        {saved ? (
          <Alert variant="success" title="Tersimpan">
            Perubahan layanan berhasil disimpan ke katalog.
          </Alert>
        ) : null}
      </div>
    </details>
  );
}
