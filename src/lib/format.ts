const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * PRD 15.1 — Format mata uang: seluruh nominal ditampilkan sebagai `Rp150.000`,
 * sementara backend menyimpan integer (150000).
 */
export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(amount).replace(/\u00a0/g, "");
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Jakarta",
});

/**
 * PRD 15.2 — Format tanggal: `11 Desember 2026, 10.30 WIB`.
 * Database menyimpan waktu dalam UTC, tampilan memakai zona Asia/Jakarta.
 */
export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${dateFormatter.format(date)}, ${timeFormatter.format(date)} WIB`;
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateFormatter.format(date);
}

/** Ukuran berkas dalam satuan yang mudah dibaca (mis. `2,4 MB`). */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toLocaleString("id-ID", { maximumFractionDigits: 1 })} ${units[unitIndex]}`;
}
