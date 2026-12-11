"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { PaymentStatusBadge } from "@/components/dashboard/status-badge";
import {
  paymentMethodLabel,
  paymentStatusMeta,
  type Payment,
  type PaymentMethodType,
  type PaymentStatus,
} from "@/types/order";
import { formatDate, formatRupiah } from "@/lib/format";

const statusOptions = Object.keys(paymentStatusMeta) as PaymentStatus[];
const methodOptions: PaymentMethodType[] = ["qris", "bank_transfer"];

export function AdminPaymentsTable({
  payments,
  orderNumbers,
  customerNames,
  canExport,
}: {
  payments: Payment[];
  orderNumbers: Record<string, string>;
  customerNames: Record<string, string>;
  canExport: boolean;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PaymentStatus | "all">("all");
  const [method, setMethod] = useState<PaymentMethodType | "all">("all");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus = status === "all" || payment.status === status;
      const matchesMethod = method === "all" || payment.paymentMethod === method;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        payment.paymentNumber.toLowerCase().includes(normalizedQuery) ||
        (orderNumbers[payment.orderId] ?? "")
          .toLowerCase()
          .includes(normalizedQuery) ||
        (customerNames[payment.orderId] ?? "")
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesStatus && matchesMethod && matchesQuery;
    });
  }, [payments, orderNumbers, customerNames, query, status, method]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
    setMethod("all");
  };

  const hasFilter =
    query.length > 0 || status !== "all" || method !== "all";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pembayaran-cari">Cari pembayaran</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="pembayaran-cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nomor pembayaran, pesanan, atau pelanggan"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pembayaran-status">Status</Label>
          <select
            id="pembayaran-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as PaymentStatus | "all")
            }
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua status</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {paymentStatusMeta[option].label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pembayaran-metode">Metode</Label>
          <select
            id="pembayaran-metode"
            value={method}
            onChange={(event) =>
              setMethod(event.target.value as PaymentMethodType | "all")
            }
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua metode</option>
            {methodOptions.map((option) => (
              <option key={option} value={option}>
                {paymentMethodLabel[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {payments.length} pembayaran.
        </p>
        <div className="flex items-center gap-4">
          {hasFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-secondary hover:underline"
            >
              Atur ulang filter
            </button>
          ) : null}
          {canExport ? (
            <Button
              variant="outline"
              size="sm"
              disabled
              title="Ekspor aktif setelah integrasi penyimpanan laporan terhubung."
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Ekspor CSV
            </Button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Tidak ada pembayaran yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kata kunci pencarian atau pilih status dan metode lain.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
          <table className="w-full min-w-[52rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-5 py-3 font-medium">Nomor pembayaran</th>
                <th className="px-5 py-3 font-medium">Pesanan</th>
                <th className="px-5 py-3 font-medium">Pelanggan</th>
                <th className="px-5 py-3 font-medium">Metode</th>
                <th className="px-5 py-3 text-right font-medium">Nominal</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Bukti</th>
                <th className="px-5 py-3 font-medium">Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b border-border/70 last:border-0"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/pembayaran/${payment.id}`}
                      className="font-medium text-foreground hover:text-secondary hover:underline"
                    >
                      {payment.paymentNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {orderNumbers[payment.orderId] ?? "—"}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {customerNames[payment.orderId] ?? "—"}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {paymentMethodLabel[payment.paymentMethod]}
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-foreground">
                    {formatRupiah(payment.amount)}
                  </td>
                  <td className="px-5 py-3">
                    <PaymentStatusBadge status={payment.status} />
                  </td>
                  <td className="px-5 py-3">
                    {payment.proofUploaded ? (
                      <Badge variant="success">Ada</Badge>
                    ) : (
                      <Badge variant="neutral">Tidak ada</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-muted">
                    {formatDate(payment.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
