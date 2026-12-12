import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  Download,
  FileText,
  MessageSquare,
  Receipt,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminOrderActions } from "@/components/admin/order-actions";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import { hasPermission } from "@/lib/permissions";
import {
  getCurrentStaff,
  getCustomerAccountById,
  getCustomerAccountName,
  getPlatformOrderById,
  getPlatformPayments,
  platformOrders,
  staffMembers,
} from "@/lib/data/admin";
import { getInvoiceByOrderId } from "@/lib/data/payments";
import { customerAccountStatusMeta } from "@/types/admin";
import {
  documentTypeLabel,
  orderStatusMeta,
} from "@/types/order";
import {
  formatDateTime,
  formatFileSize,
  formatRupiah,
} from "@/lib/format";

export function generateStaticParams() {
  return platformOrders.map((order) => ({ id: order.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = getPlatformOrderById(id);

  return {
    title: order ? `Pesanan ${order.orderNumber}` : "Pesanan tidak ditemukan",
  };
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <AdminOrderDetail params={params} />
    </Suspense>
  );
}

async function AdminOrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "orders.view")) {
    return <AccessDenied module="Pesanan" />;
  }

  const order = getPlatformOrderById(id);

  if (!order) {
    notFound();
  }

  const statusMeta = orderStatusMeta[order.status];
  const customer = getCustomerAccountById(order.customerId);
  const payment = getPlatformPayments().find((item) => item.orderId === order.id);
  const invoice = getInvoiceByOrderId(order.id);
  const statusLogs = [...order.statusLogs].reverse();

  const canChangeStatus = hasPermission(staff.role, "orders.change_status");
  const canAssign = hasPermission(staff.role, "orders.assign");
  const canUpdate = hasPermission(staff.role, "orders.update");
  const canCancel = hasPermission(staff.role, "orders.cancel");
  const canUpload = hasPermission(staff.role, "documents.upload");

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/admin/pesanan"
        className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke daftar pesanan
      </Link>

      <AdminPageHeader
        title={order.orderNumber}
        description={`Dibuat ${formatDateTime(order.createdAt)} · ${getCustomerAccountName(
          order.customerId,
        )}`}
        action={
          canUpdate ? (
            <Button
              type="button"
              variant="outline"
              disabled
              title="Penyuntingan pesanan aktif setelah backend terhubung."
            >
              Edit pesanan
            </Button>
          ) : null
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={order.status} />
        <span className="text-sm text-muted">{statusMeta.description}</span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Pelanggan</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Nama</span>
                <Link
                  href={`/admin/pelanggan/${order.customerId}`}
                  className="font-medium text-foreground hover:text-secondary hover:underline"
                >
                  {getCustomerAccountName(order.customerId)}
                </Link>
              </div>
              {customer ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Status akun</span>
                    <Badge variant={customerAccountStatusMeta[customer.status].variant}>
                      {customerAccountStatusMeta[customer.status].label}
                    </Badge>
                  </div>
                  {customer.email ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Email</span>
                      <span className="font-medium text-foreground">
                        {customer.email}
                      </span>
                    </div>
                  ) : null}
                  {customer.phone ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Telepon</span>
                      <span className="font-medium text-foreground">
                        {customer.phone}
                      </span>
                    </div>
                  ) : null}
                  {customer.institution ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Institusi</span>
                      <span className="font-medium text-foreground">
                        {customer.institution}
                      </span>
                    </div>
                  ) : null}
                </>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rincian pesanan</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ul className="flex flex-col divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex flex-col gap-1 py-3 first:pt-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">
                          {item.serviceName}
                        </span>
                        <span className="text-xs text-muted">
                          Paket {item.packageName}
                          {item.quantity > 1 ? ` · ${item.quantity} satuan` : ""}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                    {item.quantity > 1 ? (
                      <span className="text-xs text-muted">
                        {formatRupiah(item.unitPrice)} per satuan
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>

              <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-medium text-foreground">
                    {formatRupiah(order.subtotal)}
                  </dd>
                </div>
                {order.discountAmount > 0 ? (
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Diskon</dt>
                    <dd className="font-medium text-success">
                      −{formatRupiah(order.discountAmount)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between border-t border-border pt-2">
                  <dt className="font-semibold text-foreground">Total</dt>
                  <dd className="text-base font-semibold text-foreground">
                    {formatRupiah(order.totalAmount)}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2 rounded-xl bg-muted-soft p-4 text-sm">
                <div className="flex items-center gap-2 text-muted">
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  <span>Tenggat pengerjaan</span>
                </div>
                <span className="font-medium text-foreground">
                  {formatDateTime(order.deadlineAt)}
                </span>
              </div>

              {order.customerNotes ? (
                <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <MessageSquare className="h-4 w-4 text-muted" aria-hidden="true" />
                    Catatan pelanggan
                  </span>
                  <p className="text-sm text-muted">{order.customerNotes}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progres pesanan</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline order={order} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat status</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="flex flex-col gap-4">
                {statusLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-col gap-1 border-l-2 border-border pl-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={log.newStatus} />
                      <span className="text-xs text-muted">
                        {formatDateTime(log.createdAt)}
                      </span>
                      <Badge variant={log.customerVisible ? "secondary" : "neutral"}>
                        {log.customerVisible ? "Terlihat pelanggan" : "Internal"}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted">
                      Diubah oleh {log.changedBy}
                    </span>
                    {log.notes ? (
                      <p className="text-sm text-muted">{log.notes}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <AdminOrderActions
            orderId={order.id}
            status={order.status}
            assignedStaffId={order.assignedStaffId}
            staff={staffMembers
              .filter((member) => member.isActive)
              .map((member) => ({ id: member.id, fullName: member.fullName }))}
            internalNotes={order.notes
              .filter((note) => note.visibility === "internal")
              .map((note) => ({
                id: note.id,
                authorName: note.authorName,
                note: note.note,
                createdAt: note.createdAt,
              }))}
            canChangeStatus={canChangeStatus}
            canAssign={canAssign}
            canCancel={canCancel}
            canUpload={canUpload}
          />

          <Card>
            <CardHeader>
              <CardTitle>Dokumen</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {order.documents.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada dokumen pada pesanan ini.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {order.documents.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-start gap-3 rounded-xl border border-border p-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary-soft text-secondary">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-sm font-medium text-foreground">
                          {doc.originalFilename}
                        </span>
                        <span className="text-xs text-muted">
                          {documentTypeLabel[doc.documentType]} ·{" "}
                          {formatFileSize(doc.fileSize)} · versi {doc.version}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled
                        title="Pengunduhan aktif setelah penyimpanan dokumen (object storage) terhubung."
                        aria-label={`Unduh ${doc.originalFilename} (belum tersedia)`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <Alert variant="info">
                Pengunduhan berkas akan aktif setelah penyimpanan dokumen
                (object storage) terhubung ke portal.
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              {payment ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Status</span>
                    <PaymentStatusBadge status={payment.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Nomor pembayaran</span>
                    <span className="font-medium text-foreground">
                      {payment.paymentNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Nominal</span>
                    <span className="font-medium text-foreground">
                      {formatRupiah(payment.amount)}
                    </span>
                  </div>
                  {invoice ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-muted">
                        <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                        Invoice
                      </span>
                      <span className="font-medium text-foreground">
                        {invoice.invoiceNumber}
                      </span>
                    </div>
                  ) : null}
                  <Link
                    href={`/admin/pembayaran/${payment.id}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "mt-1",
                    })}
                  >
                    Lihat detail pembayaran
                  </Link>
                </>
              ) : (
                <p className="text-muted">
                  Belum ada data pembayaran untuk pesanan ini.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
