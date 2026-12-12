import Link from "next/link";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      {children}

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
