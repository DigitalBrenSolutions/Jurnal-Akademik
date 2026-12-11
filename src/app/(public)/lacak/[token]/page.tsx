import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Clock,
  Download,
  FileText,
  Link2,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailSkeleton } from "@/components/ui/detail-skeleton";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import {
  getOrderByTrackingToken,
  getTrackingByToken,
  getTrackingRecords,
} from "@/lib/data/tracking";
import { getPaymentByOrderId } from "@/lib/data/payments";
import { formatDateTime, formatFileSize, formatRupiah } from "@/lib/format";
import { siteConfig } from "@/lib/site";
import {
  documentTypeLabel,
  orderStatusMeta,
  paymentMethodLabel,
} from "@/types/order";

export function generateStaticParams() {
  return getTrackingRecords().map((record) => ({ token: record.token }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const order = getOrderByTrackingToken(token);

  return {
    title: order ? `Pesanan ${order.orderNumber}` : "Tautan tidak ditemukan",
    robots: { index: false, follow: false },
  };
}

export default function TrackingDetailPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<Container className="py-10 sm:py-12"><DetailSkeleton /></Container>}>
      <SecureOrder params={params} />
    </Suspense>
  );
}

/** Menyamarkan token agar tetap terbaca sebagian tanpa membuka nilai penuh. */
function maskToken(token: string): string {
  if (token.length <= 8) return token;
  return `${token.slice(0, 4)}••••${token.slice(-4)}`;
}

async function SecureOrder({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const record = getTrackingByToken(token);

  if (!record) {
    notFound();
  }

  const order = getOrderByTrackingToken(token);

  if (!order) {
    notFound();
  }

  const payment = getPaymentByOrderId(order.id);
  const documents = order.documents.filter(
    (document) => document.visibility === "customer",
  );
  const statusMeta = orderStatusMeta[order.status];
  const isWaitingPayment = order.status === "waiting_payment";
  const whatsappHref = `${siteConfig.contact.whatsappUrl}?text=${encodeURIComponent(
    `Halo, saya ingin menanyakan pesanan ${order.orderNumber}.`,
  )}`;

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: "Lacak Pesanan", href: "/lacak" },
          { label: order.orderNumber },
        ]}
        eyebrow="Akses aman"
        title={order.orderNumber}
        description={`Dibuat ${formatDateTime(order.createdAt)} · Tautan ${maskToken(record.token)}`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
            Dibuka melalui tautan aman
          </span>
        </div>
      </PageHeader>

      <Container className="py-10 sm:py-12">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Status pesanan</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <p className="text-sm text-muted">{statusMeta.description}</p>
                <OrderTimeline order={order} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {payment ? (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <PaymentStatusBadge status={payment.status} />
                      <span className="text-sm text-muted">
                        {paymentMethodLabel[payment.paymentMethod]}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl bg-primary-soft p-4">
                      <span className="text-sm text-muted">Nominal tagihan</span>
                      <span className="text-lg font-semibold text-primary">
                        {formatRupiah(payment.amount)}
                      </span>
                    </div>

                    {payment.paymentMethod === "qris" && isWaitingPayment ? (
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-8 text-center">
                          <QrCode className="h-8 w-8 text-muted" aria-hidden="true" />
                          <p className="text-sm font-medium text-foreground">
                            Kode QR belum tersedia
                          </p>
                          <p className="text-xs text-muted">
                            Kode QRIS dibuat per pesanan dan akan tampil setelah
                            payment gateway terhubung.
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
                    ) : null}

                    <Alert variant="info">
                      Pembayaran otomatis (QRIS) dan pembaruan status melalui
                      callback gateway belum aktif sampai merchant payment gateway
                      terhubung.
                    </Alert>
                  </>
                ) : (
                  <Alert variant="info">
                    Belum ada tagihan pembayaran untuk pesanan ini.
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dokumen</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {documents.length > 0 ? (
                  <ul className="flex flex-col gap-3">
                    {documents.map((document) => (
                      <li
                        key={document.id}
                        className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-4"
                      >
                        <FileText
                          className="h-4 w-4 shrink-0 text-secondary"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {document.originalFilename}
                          </p>
                          <p className="text-xs text-muted">
                            {documentTypeLabel[document.documentType]} ·{" "}
                            {formatFileSize(document.fileSize)} ·{" "}
                            {formatDateTime(document.createdAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled
                          title="Unduhan tersedia setelah penyimpanan berkas (object storage) terhubung."
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Unduh
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">
                    Belum ada dokumen yang tersedia pada pesanan ini.
                  </p>
                )}
                <p className="text-xs text-muted">
                  Dokumen hasil hanya dapat diunduh melalui tautan aman ini.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Ringkasan</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                {order.items.map((item) => (
                  <div key={item.id} className="flex flex-col gap-1 border-b border-border pb-3 last:border-0 last:pb-0">
                    <span className="font-medium text-foreground">{item.serviceName}</span>
                    <span className="text-xs text-muted">
                      {item.packageName} · {item.quantity} × {formatRupiah(item.unitPrice)}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="text-base font-semibold text-foreground">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Tenggat</span>
                  <span className="font-medium text-foreground">
                    {formatDateTime(order.deadlineAt)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data pemesan</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Nama</span>
                  <span className="font-medium text-foreground">
                    {record.contact.fullName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Email</span>
                  <span className="font-medium text-foreground">
                    {record.contact.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">WhatsApp</span>
                  <span className="font-medium text-foreground">
                    {record.contact.phone}
                  </span>
                </div>
                {record.expiresAt ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Tautan berlaku sampai</span>
                    <span className="font-medium text-foreground">
                      {formatDateTime(record.expiresAt)}
                    </span>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-muted" aria-hidden="true" />
                  Notifikasi WhatsApp
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm text-muted">
                  Notifikasi otomatis pada setiap perubahan status dikirim ke
                  WhatsApp Anda. Saat ini Anda dapat menghubungi tim kami secara
                  langsung.
                </p>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ className: "w-full" })}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Hubungi via WhatsApp
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-muted" aria-hidden="true" />
                  Simpan tautan ini
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm text-muted">
                  Tautan aman ini bersifat rahasia. Jangan bagikan kepada orang lain
                  karena siapa pun yang memilikinya dapat melihat pesanan Anda.
                </p>
                <Link
                  href="/lacak"
                  className={buttonVariants({ variant: "outline", className: "w-full" })}
                >
                  Lacak pesanan lain
                </Link>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
              <Badge variant="neutral">Akses tanpa akun</Badge>
              <Badge variant="outline">Tautan rahasia</Badge>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
