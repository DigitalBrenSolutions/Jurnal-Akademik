"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { Input, Label } from "@/components/ui/input";
import { orderStatusMeta, type Order, type OrderStatus } from "@/types/order";
import type { StaffMember } from "@/types/admin";
import { formatDate, formatRupiah } from "@/lib/format";

const statusOptions = Object.keys(orderStatusMeta) as OrderStatus[];

export function AdminOrdersTable({
  orders,
  staff,
  customerNames,
}: {
  orders: Order[];
  staff: StaffMember[];
  customerNames: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [service, setService] = useState("all");
  const [assignee, setAssignee] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const serviceOptions = useMemo(() => {
    const names = new Set<string>();
    for (const order of orders) {
      for (const item of order.items) {
        names.add(item.serviceName);
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [orders]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTime = toDate
      ? new Date(`${toDate}T23:59:59.999`).getTime()
      : null;

    return orders.filter((order) => {
      const createdTime = new Date(order.createdAt).getTime();

      const matchesStatus = status === "all" || order.status === status;
      const matchesService =
        service === "all" ||
        order.items.some((item) => item.serviceName === service);
      const matchesStaff =
        assignee === "all" ||
        (assignee === "unassigned"
          ? order.assignedStaffId === undefined
          : order.assignedStaffId === assignee);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        order.orderNumber.toLowerCase().includes(normalizedQuery) ||
        (customerNames[order.customerId] ?? "")
          .toLowerCase()
          .includes(normalizedQuery) ||
        order.items.some((item) =>
          item.serviceName.toLowerCase().includes(normalizedQuery),
        );
      const matchesFrom = fromTime === null || createdTime >= fromTime;
      const matchesTo = toTime === null || createdTime <= toTime;

      return (
        matchesStatus &&
        matchesService &&
        matchesStaff &&
        matchesQuery &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [orders, query, status, service, assignee, fromDate, toDate, customerNames]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
    setService("all");
    setAssignee("all");
    setFromDate("");
    setToDate("");
  };

  const hasFilter =
    query.length > 0 ||
    status !== "all" ||
    service !== "all" ||
    assignee !== "all" ||
    fromDate.length > 0 ||
    toDate.length > 0;

  const staffName = (staffId?: string) =>
    staff.find((member) => member.id === staffId)?.fullName ?? "—";

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="grid gap-4 lg:grid-cols-3">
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
              placeholder="Nomor pesanan, pelanggan, atau layanan"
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
          <Label htmlFor="pesanan-layanan">Layanan</Label>
          <select
            id="pesanan-layanan"
            value={service}
            onChange={(event) => setService(event.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua layanan</option>
            {serviceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pesanan-staf">Staf</Label>
          <select
            id="pesanan-staf"
            value={assignee}
            onChange={(event) => setAssignee(event.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="all">Semua staf</option>
            <option value="unassigned">Belum ditugaskan</option>
            {staff.map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pesanan-dari">Dibuat dari</Label>
          <Input
            id="pesanan-dari"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pesanan-sampai">Dibuat sampai</Label>
          <Input
            id="pesanan-sampai"
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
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
            Coba ubah kata kunci pencarian atau pilih filter lain.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[64rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="py-2 pr-3 font-medium">Nomor</th>
                <th className="py-2 pr-3 font-medium">Pelanggan</th>
                <th className="py-2 pr-3 font-medium">Layanan</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 pr-3 font-medium">Staf</th>
                <th className="py-2 pr-3 text-right font-medium">Total</th>
                <th className="py-2 pr-3 font-medium">Tenggat</th>
                <th className="py-2 pl-3 text-right font-medium">Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-border/70 last:border-0"
                >
                  <td className="py-3 pr-3">
                    <Link
                      href={`/admin/pesanan/${order.id}`}
                      className="font-medium text-foreground hover:text-secondary hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-3 text-muted">
                    {customerNames[order.customerId] ?? "—"}
                  </td>
                  <td className="py-3 pr-3 text-muted">
                    {order.items.map((item) => item.serviceName).join(", ")}
                  </td>
                  <td className="py-3 pr-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3 pr-3 text-muted">
                    {staffName(order.assignedStaffId)}
                  </td>
                  <td className="py-3 pr-3 text-right font-medium text-foreground">
                    {formatRupiah(order.totalAmount)}
                  </td>
                  <td className="py-3 pr-3 text-xs text-muted">
                    {formatDate(order.deadlineAt)}
                  </td>
                  <td className="py-3 pl-3 text-right text-xs text-muted">
                    {formatDate(order.createdAt)}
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
