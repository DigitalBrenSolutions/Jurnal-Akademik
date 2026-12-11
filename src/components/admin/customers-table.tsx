"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import {
  customerAccountStatusMeta,
  type CustomerAccount,
  type CustomerAccountStatus,
} from "@/types/admin";
import { formatDate, formatRupiah } from "@/lib/format";

const statusOptions = Object.keys(customerAccountStatusMeta) as CustomerAccountStatus[];

export function AdminCustomersTable({ customers }: { customers: CustomerAccount[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CustomerAccountStatus | "all">("all");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesStatus = status === "all" || customer.status === status;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        customer.fullName.toLowerCase().includes(normalizedQuery) ||
        customer.email.toLowerCase().includes(normalizedQuery) ||
        (customer.institution ?? "").toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
  }, [customers, query, status]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
  };

  const hasFilter = query.length > 0 || status !== "all";

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pelanggan-cari">Cari pelanggan</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="pelanggan-cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nama, email, atau institusi"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pelanggan-status">Status</Label>
          <select
            id="pelanggan-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as CustomerAccountStatus | "all")
            }
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua status</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {customerAccountStatusMeta[option].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {customers.length} pelanggan.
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
            Tidak ada pelanggan yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kata kunci pencarian atau pilih status lain.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="py-2 pr-3 font-medium">Nama</th>
                <th className="py-2 pr-3 font-medium">Email</th>
                <th className="py-2 pr-3 font-medium">Institusi</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 pr-3 text-right font-medium">Jumlah pesanan</th>
                <th className="py-2 pr-3 text-right font-medium">Total belanja</th>
                <th className="py-2 pr-3 font-medium">Terdaftar</th>
                <th className="py-2 pl-3 font-medium">Pesanan terakhir</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id} className="border-b border-border/70 last:border-0">
                  <td className="py-3 pr-3">
                    <Link
                      href={`/admin/pelanggan/${customer.id}`}
                      className="font-medium text-foreground hover:text-secondary hover:underline"
                    >
                      {customer.fullName}
                    </Link>
                  </td>
                  <td className="py-3 pr-3 text-muted">{customer.email}</td>
                  <td className="py-3 pr-3 text-muted">{customer.institution ?? "—"}</td>
                  <td className="py-3 pr-3">
                    <Badge variant={customerAccountStatusMeta[customer.status].variant}>
                      {customerAccountStatusMeta[customer.status].label}
                    </Badge>
                  </td>
                  <td className="py-3 pr-3 text-right font-medium text-foreground">
                    {customer.ordersCount}
                  </td>
                  <td className="py-3 pr-3 text-right font-medium text-foreground">
                    {formatRupiah(customer.totalSpent)}
                  </td>
                  <td className="py-3 pr-3 text-muted">
                    {formatDate(customer.registeredAt)}
                  </td>
                  <td className="py-3 pl-3 text-muted">
                    {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "—"}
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
