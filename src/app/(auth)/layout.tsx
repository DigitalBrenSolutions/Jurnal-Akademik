import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/lib/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-background">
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

      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>

      <footer className="border-t border-border py-5">
        <Container className="flex flex-col gap-1 text-center text-xs text-muted">
          <p>&copy; {siteConfig.legalName}. Seluruh hak dilindungi.</p>
          <p>
            <Link href="/kebijakan-privasi" className="hover:text-foreground">
              Kebijakan Privasi
            </Link>
            <span className="px-1.5">·</span>
            <Link href="/syarat-ketentuan" className="hover:text-foreground">
              Syarat &amp; Ketentuan
            </Link>
          </p>
        </Container>
      </footer>
    </div>
  );
}
