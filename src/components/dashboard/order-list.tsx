"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { Input, Label } from "@/components/ui/input";
import { orderStatusMeta, type Order, type OrderStatus } from "@/types/order";
import { formatDate, formatRupiah } from "@/lib/format";

const statusOptions: OrderStatus[] = Object.keys(orderStatusMeta) as OrderStatus[];

export function OrderList({ orders }: { orders: Order[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [fromDate, setFromDate] = useState("");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;

    return orders.filter((order) => {
      const matchesStatus = status === "all" || order.status === status;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        order.orderNumber.toLowerCase().includes(normalizedQuery) ||
        order.items.some((item) =>
          item.serviceName.toLowerCase().includes(normalizedQuery),
        );
      const matchesDate =
        fromTime === null || new Date(order.createdAt).getTime() >= fromTime;

      return matchesStatus && matchesQuery && matchesDate;
    });
  }, [orders, query, status, fromDate]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
    setFromDate("");
  };

  const hasFilter = query.length > 0 || status !== "all" || fromDate.length > 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pesanan-cari">Cari pesanan</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="pesanan-cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nomor pesanan atau nama layanan"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pesanan-status">Status</Label>
          <select
            id="pesanan-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as OrderStatus | "all")
            }
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua status</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {orderStatusMeta[option].label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pesanan-tanggal">Dibuat sejak</Label>
          <Input
            id="pesanan-tanggal"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {orders.length} pesanan.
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
            Tidak ada pesanan yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kata kunci pencarian atau pilih status lain.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((order) => (
            <li key={order.id}>
              <Link
                href={`/dashboard/pesanan/${order.id}`}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-colors hover:border-secondary/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <span>{order.items.map((item) => item.serviceName).join(", ")}</span>
                  <span className="text-xs">
                    Dibuat {formatDate(order.createdAt)}
                  </span>
                  <span className="text-xs">
                    Tenggat {formatDate(order.deadlineAt)}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-secondary">
                  Lihat detail
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
