"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/input";
import type { PaymentStatus } from "@/types/order";

/**
 * Tindakan keuangan pada pembayaran (PRD 6.4).
 *
 * Tidak ada backend pada tahap ini, sehingga setiap tindakan divalidasi lalu
 * dilaporkan apa adanya: perubahan TIDAK disimpan. Tidak ada status sukses
 * palsu (PRD 26 poin 5–6).
 */
export function AdminPaymentActions({
  paymentId,
  status,
  canVerify,
  canRefund,
}: {
  paymentId: string;
  status: PaymentStatus;
  canVerify: boolean;
  canRefund: boolean;
}) {
  const [feedback, setFeedback] = useState("");
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const showVerify = canVerify && (status === "verification" || status === "waiting_payment");
  const showRefund = canRefund && status === "paid";

  const handleRefund = () => {
    if (reason.trim().length === 0) {
      setReasonError("Alasan pengembalian dana wajib diisi.");
      return;
    }
    setReasonError("");
    setFeedback("Permintaan refund belum tersimpan karena backend belum terhubung.");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tindakan keuangan</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Alert variant="info" title="Belum tersimpan">
          Tindakan pada panel ini tercatat sebagai simulasi. Perubahan status
          pembayaran belum disimpan karena backend dan payment gateway belum
          terhubung.
        </Alert>

        {!showVerify && !showRefund ? (
          <p className="text-sm text-muted">
            Role Anda tidak memiliki izin untuk tindakan pembayaran.
          </p>
        ) : null}

        {showVerify ? (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <p className="text-sm font-medium text-foreground">
              Verifikasi bukti transfer pembayaran {paymentId}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() =>
                  setFeedback(
                    "Verifikasi belum tersimpan karena backend belum terhubung.",
                  )
                }
              >
                Verifikasi pembayaran
              </Button>
              <Button
                variant="danger"
                onClick={() =>
                  setFeedback(
                    "Penolakan pembayaran belum tersimpan karena backend belum terhubung.",
                  )
                }
              >
                Tolak pembayaran
              </Button>
            </div>
          </div>
        ) : null}

        {showRefund ? (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="refund-reason">Alasan pengembalian dana</Label>
              <Textarea
                id="refund-reason"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setReasonError("");
                }}
                placeholder="Jelaskan alasan pengembalian dana untuk catatan audit."
              />
            </div>
            {reasonError ? (
              <p className="text-xs text-danger">{reasonError}</p>
            ) : null}
            <div>
              <Button variant="danger" onClick={handleRefund}>
                Kembalikan dana (refund)
              </Button>
            </div>
          </div>
        ) : null}

        {feedback ? (
          <Alert variant="info" title="Belum tersimpan">
            {feedback}
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
