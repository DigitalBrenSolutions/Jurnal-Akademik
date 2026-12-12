import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke portal staf Pustakin.",
};

export default function LoginPage() {
  return (
    <AuthShell
      top={
        <div className="flex flex-col items-center gap-5">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke beranda
          </Link>
          <div className="flex flex-col items-center gap-2">
            <Image
              src="/pustakin.png"
              alt=""
              width={48}
              height={48}
              priority
              className="h-12 w-12 rounded-xl object-contain"
            />
            <span className="flex flex-col items-center leading-tight">
              <span className="text-base font-bold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
              <span className="text-xs text-muted">Layanan Akademik</span>
            </span>
          </div>
        </div>
      }
      title="Masuk ke akun Anda"
      description="Kelola pesanan, pantau progres, dan proses hasil layanan."
    >
      <LoginForm />
    </AuthShell>
  );
}
