/**
 * Kerangka muat untuk halaman detail yang membaca `params`.
 *
 * Dipakai sebagai `fallback` `<Suspense>` agar kerangka (shell) dapat dikirim
 * seketika saat navigasi, sementara data detail di-stream setelah tersedia
 * (PRD §26 — mengikuti pola "instant shell" Next.js 16).
 */
export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <div className="h-4 w-40 animate-pulse rounded bg-muted-soft" />
      <div className="flex flex-col gap-2">
        <div className="h-7 w-64 animate-pulse rounded bg-muted-soft" />
        <div className="h-4 w-48 animate-pulse rounded bg-muted-soft" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted-soft" />
        <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted-soft" />
      </div>
    </div>
  );
}
