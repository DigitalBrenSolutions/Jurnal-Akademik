import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Download,
  FileText,
  MessageSquare,
  Receipt,
  Wallet,
} from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { customerOrders, getOrderById } from "@/lib/data/orders";
import { getInvoiceByOrderId, getPaymentByOrderId } from "@/lib/data/payments";
import { formatDateTime, formatFileSize, formatRupiah } from "@/lib/format";
import { documentTypeLabel, orderStatusMeta } from "@/types/order";

export function generateStaticParams() {
  return customerOrders.map((order) => ({ id: order.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = getOrderById(id);

  return {
    title: order ? `Pesanan ${order.orderNumber}` : "Pesanan tidak ditemukan",
  };
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <OrderDetail params={params} />
    </Suspense>
  );
}

async function OrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrderById(id);

  if (!order) {
    notFound();
  }

  const statusMeta = orderStatusMeta[order.status];
  const payment = getPaymentByOrderId(order.id);
  const invoice = getInvoiceByOrderId(order.id);
  const visibleLogs = order.statusLogs.filter((log) => log.customerVisible).reverse();
  const customerNotes = order.notes.filter((note) => note.visibility === "customer");
  const documents = order.documents.filter((doc) => doc.visibility === "customer");

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/dashboard/pesanan"
        className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke daftar pesanan
      </Link>

      <DashboardPageHeader
        title={order.orderNumber}
        description={`Dibuat ${formatDateTime(order.createdAt)}`}
        action={
          <>
            {order.status === "waiting_payment" && payment ? (
              <Link href={`/dashboard/pembayaran/${payment.id}`} className={buttonVariants()}>
                <Wallet className="h-4 w-4" aria-hidden="true" />
                Bayar sekarang
              </Link>
            ) : null}
            <Link
              href="/kontak"
              className={buttonVariants({ variant: "outline" })}
            >
              Hubungi dukungan
            </Link>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={order.status} />
        <span className="text-sm text-muted">{statusMeta.description}</span>
      </div>

      {statusMeta.requiresCustomerAction ? (
        <Alert variant="warning" title="Pesanan membutuhkan tindakan Anda">
          {order.status === "waiting_payment"
            ? "Selesaikan pembayaran agar pesanan dapat mulai dikerjakan."
            : "Silakan hubungi tim dukungan untuk menindaklanjuti pesanan ini."}
        </Alert>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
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
                    Catatan Anda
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
                {visibleLogs.map((log) => (
                  <li key={log.id} className="flex flex-col gap-1 border-l-2 border-border pl-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={log.newStatus} />
                      <span className="text-xs text-muted">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                    <span className="text-xs text-muted">Diubah oleh {log.changedBy}</span>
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
          <Card>
            <CardHeader>
              <CardTitle>Dokumen</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {documents.length === 0 ? (
                <p className="text-sm text-muted">Belum ada dokumen pada pesanan ini.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {documents.map((doc) => (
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
                        title="Pengunduhan aktif setelah penyimpanan dokumen terhubung."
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
                    href={`/dashboard/pembayaran/${payment.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "mt-1" })}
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

          <Card>
            <CardHeader>
              <CardTitle>Catatan tim</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {customerNotes.length === 0 ? (
                <p className="text-sm text-muted">Belum ada catatan dari tim.</p>
              ) : (
                customerNotes.map((note) => (
                  <div key={note.id} className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-foreground">
                      {note.authorName}
                    </span>
                    <p className="text-sm text-muted">{note.note}</p>
                    <span className="text-xs text-muted">
                      {formatDateTime(note.createdAt)}
                    </span>
                  </div>
                ))
              )}
              <Alert variant="warning">
                <span className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Skor atau hasil pemeriksaan ditentukan oleh penyedia layanan
                  pemeriksaan dan tidak dijamin oleh platform.
                </span>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
