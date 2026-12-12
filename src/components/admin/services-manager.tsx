"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import {
  createPackage,
  createService,
  deletePackage,
  deleteService,
  updatePackage,
  updateService,
} from "@/app/actions/catalog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  pricingTypeLabel,
  type PricingType,
  type Service,
  type ServiceCategory,
  type ServicePackage,
} from "@/types/catalog";
import { formatRupiah } from "@/lib/format";

const selectClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground";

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
      {canManage ? <CreateServiceForm categories={categories} /> : null}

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
            className={selectClass}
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
          <div className="flex items-center gap-2">
            {service.isActive ? (
              <Badge variant="success">Aktif</Badge>
            ) : (
              <Badge variant="neutral">Nonaktif</Badge>
            )}
            {canManage ? <ServiceDeleteButton service={service} /> : null}
          </div>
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

        <PackageSection service={service} canManage={canManage} />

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

/** Tombol hapus layanan beserta konfirmasi. */
function ServiceDeleteButton({ service }: { service: Service }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (
      !window.confirm(
        `Hapus layanan "${service.name}"? Paketnya ikut terhapus dan tindakan ini permanen.`,
      )
    ) {
      return;
    }

    setError("");
    startTransition(async () => {
      const result = await deleteService(service.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="danger"
        size="sm"
        onClick={handleDelete}
        disabled={isPending}
      >
        <Trash2 className="h-4 w-4" />
        {isPending ? "Menghapus…" : "Hapus"}
      </Button>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}

/** Daftar paket sebuah layanan beserta aksi tambah/ubah/hapus. */
function PackageSection({
  service,
  canManage,
}: {
  service: Service;
  canManage: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState<{ pkg?: ServicePackage } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleDelete = (pkg: ServicePackage) => {
    if (!window.confirm(`Hapus paket "${pkg.name}"? Tindakan ini permanen.`)) {
      return;
    }

    setError("");
    setDeletingId(pkg.id);
    startTransition(async () => {
      const result = await deletePackage(pkg.id);
      setDeletingId(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">Paket layanan</p>
        {canManage ? (
          <Button variant="outline" size="sm" onClick={() => setForm({})}>
            <Plus className="h-4 w-4" />
            Tambah paket
          </Button>
        ) : null}
      </div>

      {service.packages.length === 0 ? (
        <p className="text-sm text-muted">Belum ada paket untuk layanan ini.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="py-2 pr-3 font-medium">Paket</th>
                <th className="py-2 pr-3 text-right font-medium">Harga</th>
                <th className="py-2 pr-3 font-medium">Durasi</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                {canManage ? (
                  <th className="py-2 pl-3 text-right font-medium">Aksi</th>
                ) : null}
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
                  <td className="py-3 pr-3">
                    {pkg.isActive ? (
                      <Badge variant="success">Aktif</Badge>
                    ) : (
                      <Badge variant="neutral">Nonaktif</Badge>
                    )}
                  </td>
                  {canManage ? (
                    <td className="py-3 pl-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setForm({ pkg })}
                        >
                          Ubah
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger"
                          onClick={() => handleDelete(pkg)}
                          disabled={isPending && deletingId === pkg.id}
                        >
                          Hapus
                        </Button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error ? <p className="text-xs text-danger">{error}</p> : null}

      {canManage && form ? (
        <PackageForm
          serviceId={service.id}
          pkg={form.pkg}
          onClose={() => setForm(null)}
        />
      ) : null}
    </div>
  );
}

/** Form tambah/ubah paket. */
function PackageForm({
  serviceId,
  pkg,
  onClose,
}: {
  serviceId: string;
  pkg?: ServicePackage;
  onClose: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(pkg?.name ?? "");
  const [price, setPrice] = useState(String(pkg?.price ?? 0));
  const [durationHours, setDurationHours] = useState(
    String(pkg?.durationHours ?? 0),
  );
  const [description, setDescription] = useState(pkg?.description ?? "");
  const [features, setFeatures] = useState((pkg?.features ?? []).join("\n"));
  const [isActive, setIsActive] = useState(pkg?.isActive ?? true);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    const priceNum = Number(price);
    const durationNum = Number(durationHours);

    if (name.trim().length < 2) {
      setError("Nama paket minimal 2 karakter.");
      return;
    }
    if (price.trim() === "" || !Number.isInteger(priceNum) || priceNum < 0) {
      setError("Harga paket harus berupa angka bulat yang tidak negatif.");
      return;
    }
    if (
      durationHours.trim() === "" ||
      !Number.isInteger(durationNum) ||
      durationNum < 0
    ) {
      setError("Durasi paket harus berupa angka bulat jam.");
      return;
    }

    const featureList = features
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    setError("");
    startTransition(async () => {
      const payload = {
        name,
        description,
        price: priceNum,
        durationHours: durationNum,
        features: featureList,
        isActive,
      };
      const result = pkg
        ? await updatePackage({ id: pkg.id, ...payload })
        : await createPackage({ serviceId, ...payload });

      if (!result.ok) {
        setError(result.error);
        return;
      }
      onClose();
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted-soft p-4">
      <p className="text-sm font-medium text-foreground">
        {pkg ? `Ubah paket: ${pkg.name}` : "Tambah paket baru"}
      </p>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`pkg-name-${serviceId}`}>Nama paket</Label>
          <Input
            id={`pkg-name-${serviceId}`}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`pkg-price-${serviceId}`}>Harga (Rp)</Label>
            <Input
              id={`pkg-price-${serviceId}`}
              type="number"
              min={0}
              value={price}
              onChange={(event) => {
                setPrice(event.target.value);
                setError("");
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`pkg-duration-${serviceId}`}>Durasi (jam)</Label>
            <Input
              id={`pkg-duration-${serviceId}`}
              type="number"
              min={0}
              value={durationHours}
              onChange={(event) => {
                setDurationHours(event.target.value);
                setError("");
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`pkg-desc-${serviceId}`}>Deskripsi</Label>
        <Textarea
          id={`pkg-desc-${serviceId}`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="min-h-20"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`pkg-features-${serviceId}`}>
          Fitur (satu per baris)
        </Label>
        <Textarea
          id={`pkg-features-${serviceId}`}
          value={features}
          onChange={(event) => setFeatures(event.target.value)}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          className="h-4 w-4 rounded border-border"
        />
        Paket aktif (tampil pada katalog publik)
      </label>

      {error ? <p className="text-xs text-danger">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={handleSubmit} disabled={isPending}>
          {isPending ? "Menyimpan…" : pkg ? "Simpan paket" : "Tambah paket"}
        </Button>
        <Button variant="ghost" onClick={onClose} disabled={isPending}>
          Batal
        </Button>
      </div>
    </div>
  );
}

/** Form tambah layanan baru. */
function CreateServiceForm({ categories }: { categories: ServiceCategory[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [pricingType, setPricingType] = useState<PricingType>("fixed");
  const [basePrice, setBasePrice] = useState("0");
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isQuotation = pricingType === "custom_quote";

  const handleSubmit = () => {
    const parsed = Number(basePrice);

    if (name.trim().length < 2) {
      setError("Nama layanan minimal 2 karakter.");
      setSaved(false);
      return;
    }
    if (!categoryId) {
      setError("Kategori wajib dipilih. Tambahkan kategori terlebih dahulu.");
      setSaved(false);
      return;
    }
    if (
      !isQuotation &&
      (basePrice.trim() === "" || !Number.isInteger(parsed) || parsed < 0)
    ) {
      setError("Harga dasar harus berupa angka bulat yang tidak negatif.");
      setSaved(false);
      return;
    }
    if (estimatedDuration.trim().length === 0) {
      setError("Estimasi pengerjaan wajib diisi.");
      setSaved(false);
      return;
    }

    setError("");
    setSaved(false);

    startTransition(async () => {
      const result = await createService({
        name,
        categoryId,
        pricingType,
        basePrice: isQuotation ? 0 : parsed,
        estimatedDuration,
        shortDescription,
        description,
        isFeatured,
        isPopular,
        isActive,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSaved(true);
      setName("");
      setBasePrice("0");
      setEstimatedDuration("");
      setShortDescription("");
      setDescription("");
      setIsFeatured(false);
      setIsPopular(false);
      setIsActive(true);
      router.refresh();
    });
  };

  return (
    <details className="rounded-2xl border border-border bg-surface">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-foreground">
        Tambah layanan baru
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-name">Nama layanan</Label>
            <Input
              id="svc-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
                setSaved(false);
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-category">Kategori</Label>
            <select
              id="svc-category"
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setError("");
              }}
              className={selectClass}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-pricing">Tipe harga</Label>
            <select
              id="svc-pricing"
              value={pricingType}
              onChange={(event) => {
                setPricingType(event.target.value as PricingType);
                setError("");
              }}
              className={selectClass}
            >
              {Object.entries(pricingTypeLabel).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-price">Harga dasar (Rp)</Label>
            <Input
              id="svc-price"
              type="number"
              min={0}
              value={isQuotation ? "0" : basePrice}
              onChange={(event) => {
                setBasePrice(event.target.value);
                setError("");
              }}
              disabled={isQuotation}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-duration">Estimasi pengerjaan</Label>
            <Input
              id="svc-duration"
              value={estimatedDuration}
              onChange={(event) => {
                setEstimatedDuration(event.target.value);
                setError("");
              }}
              placeholder="mis. 1 – 2 hari kerja"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="svc-short">Deskripsi singkat</Label>
          <Textarea
            id="svc-short"
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
            className="min-h-20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="svc-desc">Deskripsi lengkap</Label>
          <Textarea
            id="svc-desc"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(event) => setIsFeatured(event.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Tampilkan sebagai unggulan
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(event) => setIsPopular(event.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Tandai populer
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Aktif (tampil di katalog publik)
          </label>
        </div>

        {error ? <p className="text-xs text-danger">{error}</p> : null}

        <div>
          <Button variant="primary" onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Menyimpan…" : "Tambah layanan"}
          </Button>
        </div>

        {saved ? (
          <Alert variant="success" title="Tersimpan">
            Layanan baru berhasil ditambahkan ke katalog.
          </Alert>
        ) : null}
      </div>
    </details>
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
              className={selectClass}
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
