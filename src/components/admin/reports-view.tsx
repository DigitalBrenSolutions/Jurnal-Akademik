"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  RotateCcw,
  TrendingUp,
  UserPlus,
  XCircle,
} from "lucide-react";
import { SeriesBarChart } from "@/components/admin/series-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label } from "@/components/ui/input";
import { mockNow } from "@/lib/data/mock-time";
import { formatDate, formatRupiah } from "@/lib/format";
import {
  reportRangeLabel,
  type CustomerAccount,
  type ReportCustomerRow,
  type ReportData,
  type ReportRangeKey,
  type ReportServiceRow,
  type ReportStaffRow,
  type SeriesPoint,
  type StaffMember,
} from "@/types/admin";
import type { Order, Payment } from "@/types/order";

const DAY_MS = 24 * 60 * 60 * 1000;
const rangeKeys = Object.keys(reportRangeLabel) as ReportRangeKey[];

const dayLabel = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});

const selectClassName =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground";

export function AdminReportsView({
  orders,
  payments,
  customers,
  staff,
  canExport,
}: {
  orders: Order[];
  payments: Payment[];
  customers: CustomerAccount[];
  staff: StaffMember[];
  canExport: boolean;
}) {
  const [range, setRange] = useState<ReportRangeKey>("30d");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const { startMs, endMs } = useMemo(() => {
    const nowMs = new Date(mockNow).getTime();
    const now = new Date(mockNow);

    switch (range) {
      case "today": {
        const start = Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate(),
        );
        return { startMs: start, endMs: start + DAY_MS - 1 };
      }
      case "7d":
        return { startMs: nowMs - 7 * DAY_MS, endMs: nowMs };
      case "30d":
        return { startMs: nowMs - 30 * DAY_MS, endMs: nowMs };
      case "month":
        return {
          startMs: Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
          endMs: nowMs,
        };
      case "year":
        return { startMs: Date.UTC(now.getUTCFullYear(), 0, 1), endMs: nowMs };
      case "custom": {
        const start = fromDate
          ? new Date(`${fromDate}T00:00:00.000Z`).getTime()
          : nowMs - 30 * DAY_MS;
        const end = toDate
          ? new Date(`${toDate}T23:59:59.999Z`).getTime()
          : nowMs;
        return { startMs: Math.min(start, end), endMs: Math.max(start, end) };
      }
      default:
        return { startMs: nowMs - 7 * DAY_MS, endMs: nowMs };
    }
  }, [range, fromDate, toDate]);

  const dayCount = Math.floor((endMs - startMs) / DAY_MS) + 1;

  const report: ReportData = useMemo(() => {
    const inWindow = (value?: string) => {
      if (!value) return false;
      const time = new Date(value).getTime();
      return time >= startMs && time <= endMs;
    };

    const paidInWindow = payments.filter(
      (payment) => payment.status === "paid" && inWindow(payment.paidAt),
    );
    const revenue = paidInWindow.reduce(
      (sum, payment) => sum + payment.amount,
      0,
    );
    const paymentsReceived = paidInWindow.length;

    const paymentsPending = payments.filter(
      (payment) =>
        (payment.status === "verification" ||
          payment.status === "waiting_payment") &&
        inWindow(payment.createdAt),
    ).length;

    const refunds = payments
      .filter(
        (payment) => payment.status === "refunded" && inWindow(payment.createdAt),
      )
      .reduce((sum, payment) => sum + payment.amount, 0);

    const ordersInWindow = orders.filter((order) => inWindow(order.createdAt));
    const ordersTotal = ordersInWindow.length;
    const ordersCompleted = ordersInWindow.filter(
      (order) => order.status === "completed",
    ).length;
    const ordersCancelled = ordersInWindow.filter(
      (order) => order.status === "cancelled",
    ).length;

    const newCustomers = customers.filter((customer) =>
      inWindow(customer.registeredAt),
    ).length;

    const serviceMap = new Map<string, ReportServiceRow>();
    for (const order of ordersInWindow) {
      for (const item of order.items) {
        const row = serviceMap.get(item.serviceName) ?? {
          serviceName: item.serviceName,
          orders: 0,
          revenue: 0,
        };
        row.orders += 1;
        if (order.status !== "cancelled") {
          row.revenue += order.totalAmount;
        }
        serviceMap.set(item.serviceName, row);
      }
    }
    const services = [...serviceMap.values()].sort((a, b) => b.orders - a.orders);

    const staffRows: ReportStaffRow[] = staff.map((member) => ({
      staffId: member.id,
      staffName: member.fullName,
      completed: member.completedAssignments,
      active: member.activeAssignments,
      onTimeRate: member.onTimeRate,
    }));

    const customerRows: ReportCustomerRow[] = [...customers]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5)
      .map((customer) => ({
        customerId: customer.id,
        customerName: customer.fullName,
        orders: customer.ordersCount,
        totalSpent: customer.totalSpent,
      }));

    const windowLabel = `${reportRangeLabel[range]}: ${formatDate(
      new Date(startMs),
    )} – ${formatDate(new Date(endMs))}`;

    return {
      windowLabel,
      revenue,
      paymentsReceived,
      paymentsPending,
      refunds,
      ordersTotal,
      ordersCompleted,
      ordersCancelled,
      newCustomers,
      services,
      staff: staffRows,
      customers: customerRows,
    };
  }, [orders, payments, customers, staff, startMs, endMs, range]);

  const revenueSeries: SeriesPoint[] = useMemo(() => {
    if (dayCount > 31) return [];

    const startBucket = Math.floor(startMs / DAY_MS) * DAY_MS;
    const points: SeriesPoint[] = [];

    for (let time = startBucket; time <= endMs; time += DAY_MS) {
      const key = new Date(time).toISOString().slice(0, 10);
      const value = payments
        .filter(
          (payment) =>
            payment.status === "paid" &&
            payment.paidAt !== undefined &&
            payment.paidAt.slice(0, 10) === key,
        )
        .reduce((sum, payment) => sum + payment.amount, 0);
      points.push({ label: dayLabel.format(new Date(time)), value });
    }

    return points;
  }, [payments, startMs, endMs, dayCount]);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-4 pt-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="laporan-rentang">Rentang laporan</Label>
              <select
                id="laporan-rentang"
                value={range}
                onChange={(event) =>
                  setRange(event.target.value as ReportRangeKey)
                }
                className={selectClassName}
              >
                {rangeKeys.map((key) => (
                  <option key={key} value={key}>
                    {reportRangeLabel[key]}
                  </option>
                ))}
              </select>
            </div>
            {range === "custom" ? (
              <>
                <Field label="Dari tanggal" htmlFor="laporan-dari">
                  <Input
                    id="laporan-dari"
                    type="date"
                    value={fromDate}
                    onChange={(event) => setFromDate(event.target.value)}
                  />
                </Field>
                <Field label="Sampai tanggal" htmlFor="laporan-sampai">
                  <Input
                    id="laporan-sampai"
                    type="date"
                    value={toDate}
                    onChange={(event) => setToDate(event.target.value)}
                  />
                </Field>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted" aria-live="polite">
              Periode aktif: {report.windowLabel}
            </p>
            {canExport ? (
              <Button
                variant="outline"
                size="sm"
                disabled
                title="Ekspor aktif setelah integrasi penyimpanan laporan terhubung."
              >
                Ekspor laporan
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <section
        aria-label="Statistik laporan"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Pendapatan"
          value={formatRupiah(report.revenue)}
          icon={TrendingUp}
          tone="success"
          hint="Pembayaran terverifikasi pada rentang"
        />
        <StatCard
          label="Pembayaran diterima"
          value={report.paymentsReceived}
          icon={CheckCircle2}
          tone="success"
          hint="Jumlah pembayaran terverifikasi"
        />
        <StatCard
          label="Menunggu pembayaran"
          value={report.paymentsPending}
          icon={Clock}
          tone="warning"
          hint="Verifikasi atau menunggu pembayaran"
        />
        <StatCard
          label="Refund"
          value={formatRupiah(report.refunds)}
          icon={RotateCcw}
          tone="warning"
          hint="Dana dikembalikan ke pelanggan"
        />
        <StatCard
          label="Total pesanan"
          value={report.ordersTotal}
          icon={ClipboardList}
          hint="Pesanan dibuat pada rentang"
        />
        <StatCard
          label="Selesai"
          value={report.ordersCompleted}
          icon={CheckCircle2}
          tone="success"
          hint="Pesanan berstatus selesai"
        />
        <StatCard
          label="Dibatalkan"
          value={report.ordersCancelled}
          icon={XCircle}
          tone="warning"
          hint="Pesanan berstatus dibatalkan"
        />
        <StatCard
          label="Pelanggan baru"
          value={report.newCustomers}
          icon={UserPlus}
          tone="secondary"
          hint="Registrasi pada rentang"
        />
      </section>

      {dayCount <= 31 ? (
        <SeriesBarChart
          title="Pendapatan harian"
          description="Pembayaran terverifikasi pada rentang aktif."
          points={revenueSeries}
          formatValue={formatRupiah}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Layanan terpopuler</CardTitle>
          </CardHeader>
          <CardContent>
            {report.services.length === 0 ? (
              <p className="text-sm text-muted">Belum ada data layanan pada rentang ini.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[24rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                      <th className="py-2 pr-3 font-medium">Nama layanan</th>
                      <th className="py-2 pr-3 font-medium">Pesanan</th>
                      <th className="py-2 text-right font-medium">Pendapatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.services.map((row) => (
                      <tr
                        key={row.serviceName}
                        className="border-b border-border/70 last:border-0"
                      >
                        <td className="py-3 pr-3 text-foreground">
                          {row.serviceName}
                        </td>
                        <td className="py-3 pr-3 text-foreground">{row.orders}</td>
                        <td className="py-3 text-right text-foreground">
                          {formatRupiah(row.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performa staf</CardTitle>
          </CardHeader>
          <CardContent>
            {report.staff.length === 0 ? (
              <p className="text-sm text-muted">Belum ada data staf.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[24rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                      <th className="py-2 pr-3 font-medium">Nama</th>
                      <th className="py-2 pr-3 font-medium">Selesai</th>
                      <th className="py-2 pr-3 font-medium">Aktif</th>
                      <th className="py-2 text-right font-medium">Ketepatan waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.staff.map((row) => (
                      <tr
                        key={row.staffId}
                        className="border-b border-border/70 last:border-0"
                      >
                        <td className="py-3 pr-3 text-foreground">
                          {row.staffName}
                        </td>
                        <td className="py-3 pr-3 text-foreground">{row.completed}</td>
                        <td className="py-3 pr-3 text-foreground">{row.active}</td>
                        <td className="py-3 text-right text-foreground">
                          {Math.round(row.onTimeRate * 100)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pelanggan teratas</CardTitle>
        </CardHeader>
        <CardContent>
          {report.customers.length === 0 ? (
            <p className="text-sm text-muted">Belum ada data pelanggan.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                    <th className="py-2 pr-3 font-medium">Nama</th>
                    <th className="py-2 pr-3 font-medium">Pesanan</th>
                    <th className="py-2 text-right font-medium">Total belanja</th>
                  </tr>
                </thead>
                <tbody>
                  {report.customers.map((row) => (
                    <tr
                      key={row.customerId}
                      className="border-b border-border/70 last:border-0"
                    >
                      <td className="py-3 pr-3 text-foreground">
                        {row.customerName}
                      </td>
                      <td className="py-3 pr-3 text-foreground">{row.orders}</td>
                      <td className="py-3 text-right text-foreground">
                        {formatRupiah(row.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
