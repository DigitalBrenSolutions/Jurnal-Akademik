import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Loader,
  PlusCircle,
  Wallet,
} from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { getRecentOrders, getOrderStats } from "@/lib/data/orders";
import { getCustomerNotifications } from "@/lib/data/customer";
import { formatDateTime, formatRupiah } from "@/lib/format";

export const metadata: Metadata = {
  title: "Ringkasan",
};

const quickActions = [
  {
    href: "/dashboard/pesan",
    label: "Buat pesanan baru",
    description: "Pilih layanan dan unggah dokumen Anda.",
    icon: PlusCircle,
  },
  {
    href: "/dashboard/pesanan",
    label: "Pantau pesanan",
    description: "Lihat status dan riwayat seluruh pesanan.",
    icon: ClipboardList,
  },
  {
    href: "/dashboard/pembayaran",
    label: "Pembayaran",
    description: "Selesaikan pembayaran yang masih tertunda.",
    icon: CreditCard,
  },
  {
    href: "/dashboard/dokumen",
    label: "Dokumen saya",
    description: "Akses dokumen masukan dan hasil pekerjaan.",
    icon: FileText,
  },
];

export default function DashboardOverviewPage() {
  const stats = getOrderStats();
  const recentOrders = getRecentOrders(4);
  const notifications = getCustomerNotifications();

  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Ringkasan"
        description="Pantau pesanan, pembayaran, dan dokumen layanan akademik Anda."
        action={
          <Link href="/dashboard/pesan" className={buttonVariants()}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Buat pesanan
          </Link>
        }
      />

      <section aria-label="Statistik pesanan" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total pesanan"
          value={stats.total}
          icon={ClipboardList}
          hint="Seluruh pesanan yang pernah dibuat"
          href="/dashboard/pesanan"
        />
        <StatCard
          label="Menunggu pembayaran"
          value={stats.waitingPayment}
          icon={Wallet}
          tone="warning"
          hint="Perlu tindakan Anda"
          href="/dashboard/pembayaran"
        />
        <StatCard
          label="Sedang diproses"
          value={stats.inProgress}
          icon={Loader}
          tone="secondary"
          hint="Dalam pengerjaan tim"
        />
        <StatCard
          label="Selesai"
          value={stats.completed}
          icon={CheckCircle2}
          tone="success"
          hint="Hasil telah tersedia"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle>Pesanan terbaru</CardTitle>
            <Link
              href="/dashboard/pesanan"
              className="flex items-center gap-1 text-sm font-medium text-secondary hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted">Belum ada pesanan.</p>
            ) : (
              recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/pesanan/${order.id}`}
                  className="flex flex-col gap-2 rounded-xl border border-border p-4 transition-colors hover:border-secondary/40 hover:bg-muted-soft/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {order.orderNumber}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <span className="text-sm text-muted">
                      {order.items.map((item) => item.serviceName).join(", ")}
                    </span>
                    <span className="text-xs text-muted">
                      Dibuat {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                    <span className="text-sm font-semibold text-foreground">
                      {formatRupiah(order.totalAmount)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card id="notifikasi">
            <CardHeader>
              <CardTitle>Notifikasi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {notifications.map((notification) => (
                <div key={notification.id} className="flex gap-3">
                  <span
                    className={
                      notification.isRead
                        ? "mt-1.5 h-2 w-2 shrink-0 rounded-full bg-border"
                        : "mt-1.5 h-2 w-2 shrink-0 rounded-full bg-danger"
                    }
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {notification.title}
                    </p>
                    <p className="text-sm text-muted">{notification.message}</p>
                    <p className="text-xs text-muted">
                      {formatDateTime(notification.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Aksi cepat</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:border-secondary/40 hover:bg-muted-soft/60"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <action.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">
                      {action.label}
                    </span>
                    <span className="text-xs text-muted">{action.description}</span>
                  </span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
