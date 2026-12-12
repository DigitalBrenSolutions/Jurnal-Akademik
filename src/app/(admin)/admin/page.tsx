import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Loader,
  Sparkles,
  Wallet,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { SeriesBarChart } from "@/components/admin/series-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { hasPermission } from "@/lib/permissions";
import {
  getActivityFeed,
  getAdminStats,
  getCurrentStaff,
  getCustomerAccountName,
  getPlatformOrders,
  getPlatformPayments,
  mockNow,
} from "@/lib/data/admin";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import type { SeriesPoint } from "@/types/admin";

export const metadata: Metadata = {
  title: "Ringkasan Admin",
};

const DAY_MS = 24 * 60 * 60 * 1000;
const dayLabel = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});

/** Membentuk deret tujuh hari terakhir (relatif `mockNow`) untuk grafik. */
function dailySeries(entries: { at: string; value: number }[]): SeriesPoint[] {
  const nowMs = new Date(mockNow).getTime();

  return Array.from({ length: 7 }, (_, index) => {
    const key = new Date(nowMs - (6 - index) * DAY_MS).toISOString().slice(0, 10);
    const value = entries
      .filter((entry) => entry.at.slice(0, 10) === key)
      .reduce((sum, entry) => sum + entry.value, 0);

    return { label: dayLabel.format(new Date(`${key}T00:00:00.000Z`)), value };
  });
}

export default async function AdminDashboardPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "dashboard.view")) {
    return <AccessDenied module="Ringkasan" />;
  }

  const stats = getAdminStats();
  const orders = getPlatformOrders();
  const payments = getPlatformPayments();
  const recentOrders = orders.slice(0, 6);
  const activity = getActivityFeed();

  const revenueSeries = dailySeries(
    payments
      .filter((payment) => payment.status === "paid" && payment.paidAt)
      .map((payment) => ({ at: payment.paidAt as string, value: payment.amount })),
  );

  const ordersSeries = dailySeries(
    orders.map((order) => ({ at: order.createdAt, value: 1 })),
  );

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Ringkasan"
        description="Pantau kinerja platform berdasarkan data agregasi pesanan dan pembayaran."
      />

      <section aria-label="Statistik platform" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total pendapatan"
          value={formatRupiah(stats.totalRevenue)}
          icon={Sparkles}
          tone="success"
          hint="Akumulasi pembayaran terverifikasi"
          href="/admin/pembayaran"
        />
        <StatCard
          label="Total pesanan"
          value={stats.totalOrders}
          icon={ClipboardList}
          hint="Seluruh pesanan pada platform"
          href="/admin/pesanan"
        />
        <StatCard
          label="Pesanan baru (7 hari)"
          value={stats.newOrders}
          icon={ArrowUpRight}
          tone="secondary"
          hint="Dibuat dalam tujuh hari terakhir"
          href="/admin/pesanan"
        />
        <StatCard
          label="Sedang diproses"
          value={stats.processing}
          icon={Loader}
          tone="secondary"
          hint="Dibayar, antrean, dikerjakan, revisi"
          href="/admin/pesanan"
        />
        <StatCard
          label="Selesai"
          value={stats.completed}
          icon={CheckCircle2}
          tone="success"
          hint="Pesanan telah tuntas"
        />
        <StatCard
          label="Menunggu pembayaran"
          value={stats.pendingPayments}
          icon={Wallet}
          tone="warning"
          hint="Perlu tindak lanjut pembayaran"
          href="/admin/pembayaran"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <SeriesBarChart
          title="Grafik pendapatan"
          description="Pembayaran terverifikasi tujuh hari terakhir."
          points={revenueSeries}
          formatValue={formatRupiah}
        />
        <SeriesBarChart
          title="Grafik pesanan"
          description="Jumlah pesanan masuk tujuh hari terakhir."
          points={ordersSeries}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle>Pesanan terbaru</CardTitle>
            <Link
              href="/admin/pesanan"
              className="flex items-center gap-1 text-sm font-medium text-secondary hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted">Belum ada pesanan.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                      <th className="py-2 pr-3 font-medium">Nomor</th>
                      <th className="py-2 pr-3 font-medium">Pelanggan</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 pr-3 text-right font-medium">Total</th>
                      <th className="py-2 pl-3 text-right font-medium">Dibuat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border/70 last:border-0">
                        <td className="py-3 pr-3">
                          <Link
                            href={`/admin/pesanan/${order.id}`}
                            className="font-medium text-foreground hover:text-secondary hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-3 pr-3 text-muted">
                          {getCustomerAccountName(order.customerId)}
                        </td>
                        <td className="py-3 pr-3">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="py-3 pr-3 text-right font-medium text-foreground">
                          {formatRupiah(order.totalAmount)}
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Aktivitas terbaru</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {activity.map((item) => (
              <div key={item.id} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{item.actorName}</span> {item.action}{" "}
                    <span className="font-medium">{item.target}</span>
                  </p>
                  <p className="text-xs text-muted">{formatDateTime(item.createdAt)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan tindak lanjut</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/admin/pembayaran"
            className="flex flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:border-secondary/40 hover:bg-muted-soft/60"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <CreditCard className="h-4 w-4 text-secondary" aria-hidden="true" />
              Verifikasi pembayaran
            </span>
            <span className="text-xs text-muted">
              {payments.filter((payment) => payment.status === "verification").length} pembayaran
              menunggu verifikasi bukti transfer.
            </span>
          </Link>
          <Link
            href="/admin/pesanan"
            className="flex flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:border-secondary/40 hover:bg-muted-soft/60"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <ClipboardList className="h-4 w-4 text-secondary" aria-hidden="true" />
              Penugasan staf
            </span>
            <span className="text-xs text-muted">
              {orders.filter((order) => order.status === "queued").length} pesanan dalam antrean
              belum ditugaskan.
            </span>
          </Link>
          <Link
            href="/admin/laporan"
            className="flex flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:border-secondary/40 hover:bg-muted-soft/60"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Sparkles className="h-4 w-4 text-secondary" aria-hidden="true" />
              Laporan kinerja
            </span>
            <span className="text-xs text-muted">
              Tinjau pendapatan, layanan terpopuler, dan performa staf.
            </span>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
