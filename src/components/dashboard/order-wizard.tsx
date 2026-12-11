"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Paperclip,
  Upload,
  X,
} from "lucide-react";
import { calculateOrderPrice, type PriceResult } from "@/app/actions/order";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import { pricingTypeLabel, type Service } from "@/types/catalog";
import { cn } from "@/lib/utils";

const steps = [
  "Pilih layanan",
  "Pilih paket",
  "Unggah dokumen",
  "Ketentuan & konfirmasi",
] as const;

const QUANTITY_BASED = ["per_page", "per_word"];

interface UploadedFile {
  name: string;
  size: number;
}

export function OrderWizard({
  services,
  variant = "account",
  initialServiceSlug = "",
}: {
  services: Service[];
  /**
   * `guest` = alur tamu tanpa akun. Satu-satunya perbedaan perilaku adalah
   * pengumpulan data pemesan pada langkah terakhir beserta pesan hasilnya.
   */
  variant?: "account" | "guest";
  initialServiceSlug?: string;
}) {
  const [step, setStep] = useState(0);
  const [serviceSlug, setServiceSlug] = useState(() =>
    services.some((item) => item.slug === initialServiceSlug) ? initialServiceSlug : "",
  );
  const [packageId, setPackageId] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [priceResult, setPriceResult] = useState<PriceResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const service = services.find((item) => item.slug === serviceSlug);
  const activePackages = service?.packages.filter((item) => item.isActive) ?? [];
  const hasPackages = activePackages.length > 0;

  /** Pada alur tamu langkah terakhir sekaligus memuat data pemesan. */
  const stepLabels =
    variant === "guest"
      ? [...steps.slice(0, -1), "Data pemesan & konfirmasi"]
      : steps;

  const guestContactValid =
    variant === "account" ||
    (guestName.trim().length > 1 &&
      /\S+@\S+\.\S+/.test(guestEmail.trim()) &&
      guestPhone.trim().replace(/\D/g, "").length >= 8);

  const canProceed = (() => {
    switch (step) {
      case 0:
        return Boolean(service);
      case 1:
        return !hasPackages || Boolean(packageId);
      case 2:
        return files.length > 0;
      default:
        return termsAccepted && guestContactValid;
    }
  })();

  const goNext = () => setStep((value) => Math.min(value + 1, steps.length - 1));
  const goBack = () => setStep((value) => Math.max(value - 1, 0));

  /**
   * Harga dihitung ulang oleh server saat pengguna tiba di langkah konfirmasi,
   * sehingga nominal final selalu mengikuti katalog yang berlaku.
   */
  useEffect(() => {
    if (step !== steps.length - 1 || !serviceSlug) return;
    let cancelled = false;
    startTransition(async () => {
      const result = await calculateOrderPrice({
        slug: serviceSlug,
        packageId: packageId || undefined,
      });
      if (!cancelled) setPriceResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [step, serviceSlug, packageId]);

  const selectService = (slug: string) => {
    setServiceSlug(slug);
    setPackageId("");
    setPriceResult(null);
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list).map((file) => ({
      name: file.name,
      size: file.size,
    }));
    setFiles((current) => [...current, ...incoming]);
  };

  return (
    <div className="flex flex-col gap-6">
      <ol className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Tahapan pemesanan">
        {stepLabels.map((label, index) => {
          const state =
            index < step ? "done" : index === step ? "current" : "upcoming";
          return (
            <li
              key={label}
              aria-current={state === "current" ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold",
                  state === "current"
                    ? "border-primary bg-primary text-primary-foreground"
                    : state === "done"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-border bg-surface text-muted",
                )}
              >
                {state === "done" ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  "text-xs font-medium",
                  state === "upcoming" ? "text-muted" : "text-foreground",
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="h-1 w-full overflow-hidden rounded-full bg-muted-soft">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Langkah {step + 1} dari {steps.length}
        </p>
        <h2 className="mt-1 text-lg font-semibold text-foreground">{stepLabels[step]}</h2>

        <div className="mt-5">
          {step === 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((item) => {
                const selected = item.slug === serviceSlug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => selectService(item.slug)}
                    aria-pressed={selected}
                    className={cn(
                      "flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors",
                      selected
                        ? "border-primary bg-primary-soft"
                        : "border-border hover:border-secondary/40 hover:bg-muted-soft/60",
                    )}
                  >
                    <span className="text-sm font-semibold text-foreground">
                      {item.name}
                    </span>
                    <span className="text-xs text-muted">{item.shortDescription}</span>
                    <span className="mt-1 text-xs font-medium text-secondary">
                      {pricingTypeLabel[item.pricingType]}
                      {item.pricingType !== "custom_quote"
                        ? ` · mulai ${formatRupiah(item.basePrice)}`
                        : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="flex flex-col gap-4">
              {!service ? (
                <Alert variant="warning">Pilih layanan terlebih dahulu.</Alert>
              ) : hasPackages ? (
                <div className="flex flex-col gap-3">
                  {activePackages.map((pkg) => {
                    const selected = pkg.id === packageId;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => {
                          setPackageId(pkg.id);
                          setPriceResult(null);
                        }}
                        aria-pressed={selected}
                        className={cn(
                          "flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors",
                          selected
                            ? "border-primary bg-primary-soft"
                            : "border-border hover:border-secondary/40 hover:bg-muted-soft/60",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {pkg.name}
                          </span>
                          <span className="text-sm font-semibold text-foreground">
                            {formatRupiah(pkg.price)}
                            {QUANTITY_BASED.includes(service.pricingType)
                              ? " / satuan"
                              : ""}
                          </span>
                        </div>
                        <span className="text-xs text-muted">{pkg.description}</span>
                        <ul className="mt-1 flex flex-col gap-1">
                          {pkg.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-center gap-1.5 text-xs text-muted"
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-success"
                                aria-hidden="true"
                              />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Alert variant="info" title="Layanan dengan penawaran khusus">
                  {service.name} menggunakan penawaran khusus. Tim kami akan
                  menghubungi Anda dengan nominal penawaran setelah rincian
                  pekerjaan diterima.
                </Alert>
              )}
            </div>
          ) : null}

          {step === 2 ? (
            <div className="flex flex-col gap-4">
              <label
                htmlFor="wizard-unggah"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted-soft/50 p-8 text-center transition-colors hover:border-secondary/40"
              >
                <Upload className="h-6 w-6 text-muted" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">
                  Pilih dokumen untuk diunggah
                </span>
                <span className="text-xs text-muted">
                  PDF, DOC, atau DOCX · maksimal 20 MB per berkas
                </span>
                <input
                  id="wizard-unggah"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx"
                  className="sr-only"
                  onChange={(event) => addFiles(event.target.files)}
                />
              </label>

              {files.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${index}`}
                      className="flex items-center gap-3 rounded-xl border border-border p-3"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                        {file.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFiles((current) =>
                            current.filter((_, position) => position !== index),
                          )
                        }
                        aria-label={`Hapus ${file.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:bg-muted-soft"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}

              <Alert variant="info">
                <span className="flex items-start gap-1.5">
                  <Paperclip className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Unggahan dokumen akan tersimpan setelah penyimpanan berkas
                  (object storage) terhubung ke portal.
                </span>
              </Alert>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="flex flex-col gap-4">
              {variant === "guest" ? (
                <div className="flex flex-col gap-4">
                  <Alert variant="info" title="Pesan tanpa perlu membuat akun">
                    Isi data pemesan untuk menerima tautan aman berisi status dan
                    hasil pesanan. Tautan dikirim ke email dan WhatsApp Anda, dan
                    dapat dibuka kembali kapan saja melalui halaman lacak.
                  </Alert>
                  <Field label="Nama lengkap" htmlFor="wizard-nama">
                    <Input
                      id="wizard-nama"
                      value={guestName}
                      onChange={(event) => setGuestName(event.target.value)}
                      placeholder="Nama sesuai identitas"
                      autoComplete="name"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Email" htmlFor="wizard-email">
                      <Input
                        id="wizard-email"
                        type="email"
                        value={guestEmail}
                        onChange={(event) => setGuestEmail(event.target.value)}
                        placeholder="nama@email.com"
                        autoComplete="email"
                      />
                    </Field>
                    <Field
                      label="Nomor WhatsApp"
                      htmlFor="wizard-whatsapp"
                      hint="Notifikasi perubahan status dikirim ke nomor ini."
                    >
                      <Input
                        id="wizard-whatsapp"
                        type="tel"
                        inputMode="tel"
                        value={guestPhone}
                        onChange={(event) => setGuestPhone(event.target.value)}
                        placeholder="08xx xxxx xxxx"
                        autoComplete="tel"
                      />
                    </Field>
                  </div>
                </div>
              ) : null}

              <dl className="flex flex-col gap-2 rounded-xl border border-border p-4 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Layanan</dt>
                  <dd className="font-medium text-foreground">
                    {service?.name ?? "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Dokumen</dt>
                  <dd className="font-medium text-foreground">
                    {files.length} berkas
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-border pt-2">
                  <dt className="font-semibold text-foreground">Perkiraan total</dt>
                  <dd className="font-semibold text-foreground">
                    {isPending
                      ? "Menghitung…"
                      : priceResult?.ok
                        ? priceResult.isQuotation
                          ? "Menunggu penawaran"
                          : formatRupiah(priceResult.subtotal)
                        : "—"}
                  </dd>
                </div>
              </dl>

              <label className="flex items-start gap-3 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(event) => setTermsAccepted(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-border"
                />
                <span className="text-muted">
                  Saya menyetujui{" "}
                  <Link href="/syarat-ketentuan" className="text-secondary hover:underline">
                    Syarat &amp; Ketentuan
                  </Link>{" "}
                  dan{" "}
                  <Link href="/kebijakan-refund" className="text-secondary hover:underline">
                    Kebijakan Refund
                  </Link>
                  . Saya memahami bahwa skor atau hasil pemeriksaan ditentukan
                  penyedia layanan pemeriksaan dan tidak dijamin platform.
                </span>
              </label>

              {submitted ? (
                <Alert variant="warning" title="Pesanan belum dapat dibuat">
                  {variant === "guest"
                    ? "Backend pemesanan belum terhubung pada tahap pengembangan ini, sehingga pesanan belum tercatat. Setelah backend tersedia, sistem akan membuat pesanan, menampilkan kode QRIS untuk pembayaran, lalu mengirim tautan aman berisi status dan hasil pesanan ke email dan WhatsApp yang Anda isi."
                    : "Backend pemesanan belum terhubung pada tahap pengembangan ini, sehingga pesanan belum tercatat. Setelah backend tersedia, langkah berikutnya adalah membuat pesanan lalu melanjutkan ke pembayaran."}
                </Alert>
              ) : (
                <button
                  type="button"
                  disabled={!canProceed}
                  onClick={() => setSubmitted(true)}
                  className={buttonVariants()}
                >
                  Buat pesanan
                </button>
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Sebelumnya
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              disabled={!canProceed}
              className={buttonVariants()}
            >
              Lanjut
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
