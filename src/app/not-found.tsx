import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="flex flex-1 items-center">
        <Container className="flex flex-col items-center gap-5 py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-soft text-secondary">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold uppercase tracking-wider text-secondary">404</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Halaman tidak ditemukan
          </h1>
          <p className="max-w-md text-sm text-muted sm:text-base">
            Halaman yang Anda cari mungkin telah dipindahkan atau tidak tersedia. Silakan
            kembali ke beranda atau lihat katalog layanan.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className={buttonVariants({ size: "lg" })}>
              Kembali ke beranda
            </Link>
            <Link href="/layanan" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Lihat layanan
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
