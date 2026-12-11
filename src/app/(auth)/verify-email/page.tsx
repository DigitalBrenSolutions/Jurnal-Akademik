import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { buttonVariants } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = {
  title: "Verifikasi Email",
  description: "Verifikasi alamat email Anda untuk mengaktifkan akun.",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verifikasi email Anda"
      description="Kami mengirim tautan verifikasi ke alamat email yang Anda daftarkan."
    >
      <div className="flex flex-col gap-5">
        <div className="flex justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-soft text-secondary">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>

        <Alert variant="info" title="Belum menerima email?">
          Periksa folder spam atau promosi, atau minta pengiriman ulang. Pengiriman email
          akan aktif setelah layanan backend dihubungkan.
        </Alert>

        <div className="flex flex-col gap-3">
          <Link href="/login" className={buttonVariants({ size: "lg", className: "w-full" })}>
            Sudah terverifikasi? Masuk
          </Link>
          <Link
            href="/kontak"
            className={buttonVariants({ variant: "outline", className: "w-full" })}
          >
            Hubungi dukungan
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
