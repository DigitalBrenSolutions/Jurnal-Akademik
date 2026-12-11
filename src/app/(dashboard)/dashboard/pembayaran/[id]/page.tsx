import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  QrCode,
  Receipt,
} from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { PaymentProofForm } from "@/components/dashboard/payment-proof-form";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { customerPayments, getInvoiceByOrderId, getPaymentById } from "@/lib/data/payments";
import { getOrderById } from "@/lib/data/orders";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { paymentMethodLabel } from "@/types/order";

export function generateStaticParams() {
  return customerPayments.map((payment) => ({ id: payment.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const payment = getPaymentById(id);

  return {
    title: payment ? `Pembayaran ${payment.paymentNumber}` : "Pembayaran tidak ditemukan",
  };
}

export default function PaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PaymentDetail params={params} />
    </Suspense>
  );
}

async function PaymentDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const payment = getPaymentById(id);

  if (!payment) {
    notFound();
  }

  const order = getOrderById(payment.orderId);
  const invoice = getInvoiceByOrderId(payment.orderId);
  const isWaiting = payment.status === "waiting_payment";

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/dashboard/pembayaran"
        className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke daftar pembayaran
      </Link>

      <DashboardPageHeader
        title={payment.paymentNumber}
        description={`Dibuat ${formatDateTime(payment.createdAt)}`}
        action={
          order ? (
            <Link
              href={`/dashboard/pesanan/${order.id}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Lihat pesanan
            </Link>
          ) : null
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <PaymentStatusBadge status={payment.status} />
        <span className="text-sm text-muted">
          {paymentMethodLabel[payment.paymentMethod]}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          {isWaiting ? (
            <Card>
              <CardHeader>
                <CardTitle>Instruksi pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-primary-soft p-4">
                  <span className="text-sm text-muted">Nominal tagihan</span>
                  <span className="text-lg font-semibold text-primary">
                    {formatRupiah(payment.amount)}
                  </span>
                </div>

                {payment.paymentMethod === "qris" ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-8 text-center">
                      <QrCode className="h-8 w-8 text-muted" aria-hidden="true" />
                      <p className="text-sm font-medium text-foreground">
                        Kode QR belum tersedia
                      </p>
                      <p className="text-xs text-muted">
                        Kode QR akan ditampilkan setelah payment gateway terhubung.
                      </p>
                    </div>
                    {payment.expiresAt ? (
                      <div className="flex items-center gap-2 text-sm text-muted">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        Berlaku sampai {formatDateTime(payment.expiresAt)}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {payment.paymentMethod === "bank_transfer" && payment.bankAccount ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3 rounded-xl border border-border p-4">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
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
                      Transfer sesuai nominal tagihan, lalu unggah bukti transfer
                      pada formulir di bawah.
                    </p>
                  </div>
                ) : null}

                <Alert variant="info">
                  Pembayaran otomatis melalui QRIS belum aktif sampai payment
                  gateway terhubung. Status pembayaran pada tahap ini mengikuti
                  data yang tercatat.
                </Alert>
              </CardContent>
            </Card>
          ) : null}

          {payment.paymentMethod === "bank_transfer" && isWaiting ? (
            <Card>
              <CardHeader>
                <CardTitle>Bukti pembayaran</CardTitle>
              </CardHeader>
              <CardContent>
                <PaymentProofForm paymentNumber={payment.paymentNumber} />
              </CardContent>
            </Card>
          ) : null}

          {payment.proofUploaded ? (
            <Card>
              <CardHeader>
                <CardTitle>Bukti pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-3 text-sm">
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                <span className="text-muted">
                  Bukti transfer telah diunggah dan tercatat pada pembayaran ini.
                </span>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Rincian transaksi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <Row label="Nominal" value={formatRupiah(payment.amount)} />
              <Row
                label="Metode"
                value={paymentMethodLabel[payment.paymentMethod]}
              />
              <Row label="Penyedia" value={payment.provider} />
              <Row
                label="Referensi"
                value={payment.providerReference ?? "—"}
              />
              <Row label="Waktu dibuat" value={formatDateTime(payment.createdAt)} />
              {payment.paidAt ? (
                <Row label="Waktu dibayar" value={formatDateTime(payment.paidAt)} />
              ) : null}
              {order ? <Row label="Nomor pesanan" value={order.orderNumber} /> : null}
            </CardContent>
          </Card>

          {invoice ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-muted" aria-hidden="true" />
                  Invoice
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                <Row label="Nomor invoice" value={invoice.invoiceNumber} />
                <Row label="Nominal" value={formatRupiah(invoice.amount)} />
                <Row label="Diterbitkan" value={formatDateTime(invoice.issuedAt)} />
                <Row label="Jatuh tempo" value={formatDateTime(invoice.dueAt)} />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Status</span>
                  <span className="font-medium text-foreground">
                    {invoice.status === "paid"
                      ? "Lunas"
                      : invoice.status === "unpaid"
                        ? "Belum dibayar"
                        : "Dibatalkan"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : null}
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
