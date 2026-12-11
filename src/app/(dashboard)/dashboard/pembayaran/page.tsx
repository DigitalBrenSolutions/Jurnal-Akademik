import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Receipt } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { getCustomerPayments } from "@/lib/data/payments";
import { getInvoiceByOrderId } from "@/lib/data/payments";
import { getOrderById } from "@/lib/data/orders";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { paymentMethodLabel } from "@/types/order";

export const metadata: Metadata = {
  title: "Pembayaran",
  description: "Daftar tagihan, metode pembayaran, dan status pembayaran pesanan Anda.",
};

export default function PembayaranPage() {
  const rows = getCustomerPayments().map((payment) => ({
    payment,
    order: getOrderById(payment.orderId),
    invoice: getInvoiceByOrderId(payment.orderId),
  }));

  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Pembayaran"
        description="Pantau tagihan, status pembayaran, dan referensi transaksi seluruh pesanan Anda."
      />

      <Alert variant="info">
        Pembayaran QRIS otomatis akan aktif setelah payment gateway terhubung.
        Pada tahap ini, status pembayaran mengikuti data yang tercatat.
      </Alert>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted">
            Belum ada data pembayaran.
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map(({ payment, order, invoice }) => (
            <li key={payment.id}>
              <Link
                href={`/dashboard/pembayaran/${payment.id}`}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-colors hover:border-secondary/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span className="text-sm font-semibold text-foreground">
                      {invoice?.invoiceNumber ?? payment.paymentNumber}
                    </span>
                    <PaymentStatusBadge status={payment.status} />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {formatRupiah(payment.amount)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  {order ? <span>{order.orderNumber}</span> : null}
                  <span className="text-xs">{paymentMethodLabel[payment.paymentMethod]}</span>
                  <span className="text-xs">
                    Referensi {payment.providerReference ?? "—"}
                  </span>
                  <span className="text-xs">
                    {formatDateTime(payment.createdAt)}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-secondary">
                  Detail transaksi
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
