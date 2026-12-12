import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClipboardList, Wallet } from "lucide-react";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AdminCustomerActions } from "@/components/admin/customer-actions";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import {
  getCurrentStaff,
  getCustomerAccountById,
  getCustomerAccounts,
  getCustomerNotes,
  getOrdersByCustomer,
} from "@/lib/data/admin";
import { hasPermission } from "@/lib/permissions";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { customerAccountStatusMeta } from "@/types/admin";

export function generateStaticParams() {
  return getCustomerAccounts().map((customer) => ({ id: customer.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const customer = getCustomerAccountById(id);

  return {
    title: customer ? `Pelanggan ${customer.fullName}` : "Pelanggan tidak ditemukan",
  };
}

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CustomerDetail params={params} />
    </Suspense>
  );
}

async function CustomerDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "customers.view")) {
    return <AccessDenied module="Pelanggan" />;
  }

  const { id } = await params;
  const customer = getCustomerAccountById(id);

  if (!customer) {
    notFound();
  }

  const statusMeta = customerAccountStatusMeta[customer.status];
  const orders = getOrdersByCustomer(customer.id);
  const notes = getCustomerNotes(customer.id);
  const canUpdate = hasPermission(staff.role, "customers.update");
  const canSuspend = hasPermission(staff.role, "customers.suspend");

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/admin/pelanggan"
        className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke daftar pelanggan
      </Link>

      <AdminPageHeader title={customer.fullName} description={customer.email} />

      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Profil akun</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col divide-y divide-border text-sm">
                <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
                  <dt className="text-muted">Email</dt>
                  <dd className="font-medium text-foreground">{customer.email}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Telepon</dt>
                  <dd className="font-medium text-foreground">{customer.phone}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Institusi</dt>
                  <dd className="font-medium text-foreground">
                    {customer.institution ?? "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Status</dt>
                  <dd>
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Terdaftar</dt>
                  <dd className="font-medium text-foreground">
                    {formatDateTime(customer.registeredAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Pesanan terakhir</dt>
                  <dd className="font-medium text-foreground">
                    {customer.lastOrderAt ? formatDateTime(customer.lastOrderAt) : "—"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <section aria-label="Ringkasan pelanggan" className="grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Jumlah pesanan"
              value={customer.ordersCount}
              icon={ClipboardList}
              hint="Total pesanan pelanggan ini"
            />
            <StatCard
              label="Total belanja"
              value={formatRupiah(customer.totalSpent)}
              icon={Wallet}
              tone="success"
              hint="Akumulasi pembayaran terverifikasi"
            />
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat transaksi</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-sm text-muted">Belum ada transaksi untuk pelanggan ini.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[32rem] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                        <th className="py-2 pr-3 font-medium">Nomor</th>
                        <th className="py-2 pr-3 font-medium">Status</th>
                        <th className="py-2 pr-3 text-right font-medium">Total</th>
                        <th className="py-2 pl-3 text-right font-medium">Dibuat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-b border-border/70 last:border-0">
                          <td className="py-3 pr-3">
                            <Link
                              href={`/admin/pesanan/${order.id}`}
                              className="font-medium text-foreground hover:text-secondary hover:underline"
                            >
                              {order.orderNumber}
                            </Link>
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
              <CardTitle>Catatan layanan</CardTitle>
            </CardHeader>
            <CardContent>
              {notes.length === 0 ? (
                <p className="text-sm text-muted">Belum ada catatan layanan.</p>
              ) : (
                <ul className="flex flex-col gap-4">
                  {notes.map((note) => (
                    <li
                      key={note.id}
                      className="flex flex-col gap-1 border-l-2 border-border pl-4"
                    >
                      <span className="text-sm font-medium text-foreground">
                        {note.authorName}
                      </span>
                      <p className="text-sm text-muted">{note.note}</p>
                      <span className="text-xs text-muted">
                        {formatDateTime(note.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <AdminCustomerActions
            customerId={customer.id}
            status={customer.status}
            canUpdate={canUpdate}
            canSuspend={canSuspend}
          />
        </div>
      </div>
    </div>
  );
}
