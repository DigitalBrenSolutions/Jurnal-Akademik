import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke portal staf Pustakin.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Masuk ke akun Anda"
      description="Kelola pesanan, pantau progres, dan proses hasil layanan."
    >
      <LoginForm />
    </AuthShell>
  );
}
