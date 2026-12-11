import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi",
  description: "Atur ulang kata sandi akun Academic Services Platform.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Atur ulang kata sandi"
      description="Buat kata sandi baru untuk akun Anda."
      footer={
        <>
          Sudah mengatur kata sandi?{" "}
          <Link href="/login" className="font-medium text-secondary hover:underline">
            Masuk
          </Link>
        </>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
