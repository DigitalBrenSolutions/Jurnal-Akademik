"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileText, Search } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import type { DocumentWithOrder } from "@/lib/data/orders";
import { formatDate, formatFileSize } from "@/lib/format";
import { documentTypeLabel, type DocumentType } from "@/types/order";

const typeOptions: DocumentType[] = [
  "customer_input",
  "working_file",
  "final_result",
  "supporting_document",
];

export function DocumentList({ documents }: { documents: DocumentWithOrder[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<DocumentType | "all">("all");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return documents.filter((document) => {
      const matchesType = type === "all" || document.documentType === type;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        document.originalFilename.toLowerCase().includes(normalizedQuery) ||
        document.orderNumber.toLowerCase().includes(normalizedQuery);

      return matchesType && matchesQuery;
    });
  }, [documents, query, type]);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dokumen-cari">Cari dokumen</Label>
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
              placeholder="Nama berkas atau nomor pesanan"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dokumen-kategori">Kategori dokumen</Label>
          <select
            id="dokumen-kategori"
            value={type}
            onChange={(event) =>
              setType(event.target.value as DocumentType | "all")
            }
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua kategori</option>
            {typeOptions.map((option) => (
              <option key={option} value={option}>
                {documentTypeLabel[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Alert variant="info">
        Unduhan berkas akan aktif setelah penyimpanan dokumen (object storage)
        terhubung. Dokumen disimpan pada penyimpanan privat dengan akses terbatas.
      </Alert>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Tidak ada dokumen yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((document) => (
            <li
              key={document.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-sm font-medium text-foreground">
                    {document.originalFilename}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span>{documentTypeLabel[document.documentType]}</span>
                    <span>{formatFileSize(document.fileSize)}</span>
                    <span>Diunggah {formatDate(document.createdAt)}</span>
                    <Link
                      href={`/dashboard/pesanan/${document.orderId}`}
                      className="font-medium text-secondary hover:underline"
                    >
                      {document.orderNumber}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <Badge variant={document.visibility === "customer" ? "success" : "neutral"}>
                  {document.visibility === "customer"
                    ? "Diizinkan diunduh"
                    : "Internal"}
                </Badge>
                <button
                  type="button"
                  disabled
                  title="Unduhan aktif setelah penyimpanan dokumen terhubung."
                  aria-label={`Unduh ${document.originalFilename} (belum tersedia)`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
