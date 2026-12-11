import { ShieldX } from "lucide-react";

/**
 * Ditampilkan saat role staf yang sedang masuk tidak memiliki permission
 * untuk membuka modul terkait (PRD 7.2 — pembatasan akses di sisi server,
 * bukan hanya menyembunyikan menu).
 */
export function AccessDenied({ module }: { module: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <ShieldX className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="text-base font-semibold text-foreground">Akses ditolak</p>
      <p className="max-w-md text-sm text-muted">
        Role Anda tidak memiliki izin untuk membuka modul {module}. Hubungi Super
        Admin apabila Anda memerlukan akses tambahan.
      </p>
    </div>
  );
}
