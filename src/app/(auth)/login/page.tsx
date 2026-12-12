import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Alert } from "@/components/ui/alert";
import { demoAccounts, demoPassword } from "@/lib/data/admin";
import { staffRoleLabel } from "@/types/admin";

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
      <div className="flex flex-col gap-5">
        <LoginForm />

        <Alert variant="info" title="Akun demo">
          <ul className="flex flex-col gap-1">
            {demoAccounts.map((account) => (
              <li key={account.email}>
                <span className="font-medium text-foreground">
                  {staffRoleLabel[account.role]}
                </span>{" "}
                — {account.email}
              </li>
            ))}
          </ul>
          <p className="mt-2">
            Kata sandi demo:{" "}
            <span className="font-medium text-foreground">{demoPassword}</span>
          </p>
        </Alert>
      </div>
    </AuthShell>
  );
}
