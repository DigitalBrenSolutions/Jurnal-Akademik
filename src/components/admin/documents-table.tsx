"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Search, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { formatDate, formatFileSize } from "@/lib/format";
import {
  documentTypeLabel,
  type DocumentRecord,
  type DocumentType,
} from "@/types/order";

type Row = DocumentRecord & { orderNumber: string; customerName: string };

const typeOptions = Object.keys(documentTypeLabel) as DocumentType[];

const visibilityLabel: Record<DocumentRecord["visibility"], string> = {
  customer: "Pelanggan",
  internal: "Internal",
};

export function AdminDocumentsTable({
  documents,
  canDelete,
}: {
  documents: Row[];
  canDelete: boolean;
}) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState("all");
  const [customer, setCustomer] = useState("all");
  const [type, setType] = useState<DocumentType | "all">("all");
  const [message, setMessage] = useState<string | null>(null);

  const orderOptions = useMemo(
    () => Array.from(new Set(documents.map((document) => document.orderNumber))).sort(),
    [documents],
  );
  const customerOptions = useMemo(
    () => Array.from(new Set(documents.map((document) => document.customerName))).sort(),
    [documents],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return documents.filter((document) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        document.originalFilename.toLowerCase().includes(normalizedQuery);
      const matchesOrder = order === "all" || document.orderNumber === order;
      const matchesCustomer = customer === "all" || document.customerName === customer;
      const matchesType = type === "all" || document.documentType === type;

      return matchesQuery && matchesOrder && matchesCustomer && matchesType;
    });
  }, [documents, query, order, customer, type]);

  const resetFilters = () => {
    setQuery("");
    setOrder("all");
    setCustomer("all");
    setType("all");
    setMessage(null);
  };

  const hasFilter =
    query.length > 0 || order !== "all" || customer !== "all" || type !== "all";

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dokumen-cari">Cari berkas</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="dokumen-cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nama berkas"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dokumen-pesanan">Pesanan</Label>
          <select
            id="dokumen-pesanan"
            value={order}
            onChange={(event) => setOrder(event.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua pesanan</option>
            {orderOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dokumen-pelanggan">Pelanggan</Label>
          <select
            id="dokumen-pelanggan"
            value={customer}
            onChange={(event) => setCustomer(event.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua pelanggan</option>
            {customerOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dokumen-jenis">Jenis dokumen</Label>
          <select
            id="dokumen-jenis"
            value={type}
            onChange={(event) => setType(event.target.value as DocumentType | "all")}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua jenis</option>
            {typeOptions.map((option) => (
              <option key={option} value={option}>
                {documentTypeLabel[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {documents.length} dokumen.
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

      {message ? (
        <Alert variant="info" title="Belum tersimpan">
          {message}
        </Alert>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Tidak ada dokumen yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Ubah kata kunci pencarian atau pilih filter lain.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[60rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="py-2 pr-3 font-medium">Nama berkas</th>
                <th className="py-2 pr-3 font-medium">Jenis</th>
                <th className="py-2 pr-3 font-medium">Pesanan</th>
                <th className="py-2 pr-3 font-medium">Pelanggan</th>
                <th className="py-2 pr-3 font-medium">Ukuran</th>
                <th className="py-2 pr-3 font-medium">Versi</th>
                <th className="py-2 pr-3 font-medium">Visibilitas</th>
                <th className="py-2 pr-3 font-medium">Dibuat</th>
                <th className="py-2 pl-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((document) => (
                <tr key={document.id} className="border-b border-border/70 last:border-0">
                  <td className="py-3 pr-3 font-medium text-foreground">
                    {document.originalFilename}
                  </td>
                  <td className="py-3 pr-3 text-muted">
                    {documentTypeLabel[document.documentType]}
                  </td>
                  <td className="py-3 pr-3">
                    <Link
                      href={`/admin/pesanan/${document.orderId}`}
                      className="font-medium text-foreground hover:text-secondary hover:underline"
                    >
                      {document.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-3 text-muted">{document.customerName}</td>
                  <td className="py-3 pr-3 text-muted">
                    {formatFileSize(document.fileSize)}
                  </td>
                  <td className="py-3 pr-3 text-muted">{document.version}</td>
                  <td className="py-3 pr-3">
                    <Badge variant="outline">{visibilityLabel[document.visibility]}</Badge>
                  </td>
                  <td className="py-3 pr-3 text-xs text-muted">
                    {formatDate(document.createdAt)}
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled
                        title="Pengunduhan aktif setelah penyimpanan dokumen (object storage) terhubung."
                        aria-label={`Unduh ${document.originalFilename} (belum tersedia)`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() =>
                            setMessage(
                              `Dokumen "${document.originalFilename}" belum dihapus karena backend belum terhubung.`,
                            )
                          }
                          aria-label={`Hapus ${document.originalFilename} (belum tersedia)`}
                          title="Penghapusan aktif setelah backend terhubung."
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-danger transition-colors hover:bg-danger/10"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
