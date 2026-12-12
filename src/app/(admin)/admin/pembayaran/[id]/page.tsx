import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, Download, Image as ImageIcon } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPaymentActions } from "@/components/admin/payment-actions";
import { PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import { hasPermission } from "@/lib/permissions";
import {
  getCurrentStaff,
  getGatewayCallbacks,
  getPlatformOrderById,
  getPlatformPaymentById,
  platformPayments,
} from "@/lib/data/admin";
import { getInvoiceByOrderId } from "@/lib/data/payments";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { paymentMethodLabel } from "@/types/order";
import type { GatewayCallback } from "@/types/admin";

export function generateStaticParams() {
  return platformPayments.map((payment) => ({ id: payment.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const payment = getPlatformPaymentById(id);

  return {
    title: payment ? `Pembayaran ${payment.paymentNumber}` : "Pembayaran tidak ditemukan",
  };
}

const callbackStatusVariant: Record<
  GatewayCallback["status"],
  "success" | "warning" | "danger"
> = {
  processed: "success",
  received: "warning",
  failed: "danger",
};

export default function AdminPaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <AdminPaymentDetail params={params} />
    </Suspense>
  );
}

async function AdminPaymentDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "payments.view")) {
    return <AccessDenied module="Pembayaran" />;
  }

  const { id } = await params;
  const payment = getPlatformPaymentById(id);

  if (!payment) {
    notFound();
  }

  const order = getPlatformOrderById(payment.orderId);
  const invoice = getInvoiceByOrderId(payment.orderId);
  const callbacks = getGatewayCallbacks(payment.id);

  const canVerify = hasPermission(staff.role, "payments.verify");
  const canRefund = hasPermission(staff.role, "payments.refund");

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/admin/pembayaran"
        className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke daftar pembayaran
      </Link>

      <AdminPageHeader
        title={payment.paymentNumber}
        description={`Dibuat ${formatDateTime(payment.createdAt)}`}
      />

      <div className="flex flex-wrap items-center gap-3">
        <PaymentStatusBadge status={payment.status} />
        <span className="text-sm text-muted">
          {paymentMethodLabel[payment.paymentMethod]}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Transaksi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Nomor pesanan</span>
                {order ? (
                  <Link
                    href={`/admin/pesanan/${order.id}`}
                    className="font-medium text-foreground hover:text-secondary hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                ) : (
                  <span className="font-medium text-foreground">—</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Pelanggan</span>
                {order ? (
                  <Link
                    href={`/admin/pelanggan/${order.customerId}`}
                    className="font-medium text-foreground hover:text-secondary hover:underline"
                  >
                    {order.customerId}
                  </Link>
                ) : (
                  <span className="font-medium text-foreground">—</span>
                )}
              </div>
              <Row label="Metode" value={paymentMethodLabel[payment.paymentMethod]} />
              <Row label="Provider" value={payment.provider} />
              <Row label="Provider reference" value={payment.providerReference ?? "—"} />
              <Row label="Nominal" value={formatRupiah(payment.amount)} />
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Status</span>
                <PaymentStatusBadge status={payment.status} />
              </div>
              <Row label="Dibuat" value={formatDateTime(payment.createdAt)} />
              {payment.paidAt ? (
                <Row label="Dibayar" value={formatDateTime(payment.paidAt)} />
              ) : null}
              {payment.expiresAt ? (
                <Row label="Kedaluwarsa" value={formatDateTime(payment.expiresAt)} />
              ) : null}
              {invoice ? (
                <Row label="Nomor invoice" value={invoice.invoiceNumber} />
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bukti transfer</CardTitle>
            </CardHeader>
            <CardContent>
              {payment.proofUploaded ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-8 text-center">
                    <ImageIcon className="h-8 w-8 text-muted" aria-hidden="true" />
                    <p className="text-sm font-medium text-foreground">
                      Pratinjau bukti tersedia setelah penyimpanan dokumen terhubung
                    </p>
                    <p className="text-xs text-muted">
                      Berkas bukti transfer telah dicatat pada pembayaran ini.
                    </p>
                  </div>
                  <div>
                    <Button
                      variant="outline"
                      disabled
                      title="Unduhan aktif setelah penyimpanan dokumen terhubung."
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Unduh bukti transfer
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Pelanggan belum mengunggah bukti transfer.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat callback gateway</CardTitle>
            </CardHeader>
            <CardContent>
              {callbacks.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada callback dari payment gateway untuk pembayaran ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[40rem] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                        <th className="py-2 pr-3 font-medium">Waktu</th>
                        <th className="py-2 pr-3 font-medium">Event</th>
                        <th className="py-2 pr-3 font-medium">Status</th>
                        <th className="py-2 pr-3 font-medium">Signature</th>
                        <th className="py-2 pl-3 font-medium">Ringkasan payload</th>
                      </tr>
                    </thead>
                    <tbody>
                      {callbacks.map((callback) => (
                        <tr
                          key={callback.id}
                          className="border-b border-border/70 last:border-0"
                        >
                          <td className="py-3 pr-3 text-xs text-muted">
                            {formatDateTime(callback.receivedAt)}
                          </td>
                          <td className="py-3 pr-3 font-medium text-foreground">
                            {callback.event}
                          </td>
                          <td className="py-3 pr-3">
                            <Badge variant={callbackStatusVariant[callback.status]}>
                              {callback.status}
                            </Badge>
                          </td>
                          <td className="py-3 pr-3">
                            {callback.signatureValid ? (
                              <Badge variant="success">Valid</Badge>
                            ) : (
                              <Badge variant="danger">Tidak valid</Badge>
                            )}
                          </td>
                          <td className="py-3 pl-3 text-muted">
                            {callback.payloadSummary}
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

        <div className="flex flex-col gap-6">
          {payment.bankAccount ? (
            <Card>
              <CardHeader>
                <CardTitle>Rekening tujuan</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-start gap-3 rounded-xl border border-border p-4">
                  <Building2
                    className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  <dl className="flex flex-1 flex-col gap-1 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Bank</dt>
                      <dd className="font-medium text-foreground">
                        {payment.bankAccount.bank}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Nomor rekening</dt>
                      <dd className="font-medium text-foreground">
                        {payment.bankAccount.accountNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Atas nama</dt>
                      <dd className="font-medium text-foreground">
                        {payment.bankAccount.accountName}
                      </dd>
                    </div>
                  </dl>
                </div>
                <p className="text-xs text-muted">
                  Instruksi transfer manual yang ditampilkan kepada pelanggan pada
                  pembayaran ini.
                </p>
              </CardContent>
            </Card>
          ) : null}

          <Alert variant="info" title="Data gateway terbatas">
            Riwayat callback dan verifikasi di atas berasal dari data yang
            tercatat. Sinkronisasi status otomatis aktif setelah payment gateway
            terhubung.
          </Alert>

          <AdminPaymentActions
            paymentId={payment.id}
            status={payment.status}
            canVerify={canVerify}
            canRefund={canRefund}
          />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
