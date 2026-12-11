"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";

/**
 * Formulir unggah bukti transfer.
 *
 * PRD 26 melarang formulir dekoratif: validasi dijalankan, lalu hasil
 * dilaporkan apa adanya karena penyimpanan berkas belum terhubung.
 */
export function PaymentProofForm({ paymentNumber }: { paymentNumber: string }) {
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!fileName) {
      setError("Pilih berkas bukti transfer terlebih dahulu.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Alert variant="warning" title="Bukti transfer belum terkirim">
        Berkas <span className="font-medium">{fileName}</span> tidak dapat
        dikirim karena penyimpanan berkas dan verifikasi keuangan belum
        terhubung. Setelah backend tersedia, bukti transfer akan diunggah dan
        diverifikasi untuk pembayaran {paymentNumber}.
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <label
        htmlFor="bukti-transfer"
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted-soft/50 p-6 text-center transition-colors hover:border-secondary/40"
      >
        <Upload className="h-5 w-5 text-muted" aria-hidden="true" />
        <span className="text-sm font-medium text-foreground">
          {fileName || "Pilih berkas bukti transfer"}
        </span>
        <span className="text-xs text-muted">JPG, PNG, atau PDF · maksimal 5 MB</span>
        <input
          id="bukti-transfer"
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          className="sr-only"
          onChange={(event) => {
            setFileName(event.target.files?.[0]?.name ?? "");
            setError("");
          }}
        />
      </label>

      {error ? <p className="text-xs text-danger">{error}</p> : null}

      <button type="button" onClick={handleSubmit} className={buttonVariants()}>
        Kirim bukti pembayaran
      </button>
    </div>
  );
}
