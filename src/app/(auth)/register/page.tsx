import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat akun pelanggan Academic Services Platform.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Buat akun baru"
      description="Daftar untuk mulai memesan layanan pemeriksaan dan pendampingan dokumen akademik."
      footer={
        <>
          Sudah punya akun?{" "}
          <Link href="/login" className="font-medium text-secondary hover:underline">
            Masuk di sini
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
