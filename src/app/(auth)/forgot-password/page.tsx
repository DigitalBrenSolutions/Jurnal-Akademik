import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi",
  description: "Minta tautan pengaturan ulang kata sandi akun Anda.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Lupa kata sandi"
      description="Masukkan email akun Anda untuk menerima tautan pengaturan ulang kata sandi."
      footer={
        <>
          Ingat kata sandi Anda?{" "}
          <Link href="/login" className="font-medium text-secondary hover:underline">
            Kembali masuk
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
