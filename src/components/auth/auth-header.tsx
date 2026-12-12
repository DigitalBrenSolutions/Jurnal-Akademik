import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";

/** Header untuk halaman autentikasi selain login (lupa & atur ulang kata sandi). */
export function AuthHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <Link
          href="/"
          className="text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          Kembali ke beranda
        </Link>
      </Container>
    </header>
  );
}
