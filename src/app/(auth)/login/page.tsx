import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke portal pelanggan Academic Services Platform.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Masuk ke akun Anda"
      description="Kelola pesanan, pantau progres, dan unduh hasil layanan."
      footer={
        <>
          Belum punya akun?{" "}
          <Link href="/register" className="font-medium text-secondary hover:underline">
            Daftar sekarang
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
