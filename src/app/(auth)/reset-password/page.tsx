import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi",
  description: "Atur ulang kata sandi akun Pustakin.",
};

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeader />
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
    </>
  );
}
