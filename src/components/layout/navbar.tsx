"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/ui/container";
import { mainNav } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "nav fixed inset-x-0 top-0 z-40 transition-colors",
        scrolled
          ? "bg-[rgba(236,236,238,.94)] backdrop-blur"
          : "bg-transparent",
      )}
    >
      <Container className="nav-in flex items-center gap-7 border-b border-[rgba(22,22,26,.28)] py-4">
        <Link href="/" className="logo flex items-center gap-3" aria-label="Academic Services">
          <b className="text-[26px] font-bold leading-none tracking-tight">AS</b>
          <small className="hidden max-w-[120px] text-[8.5px] font-medium uppercase leading-[1.35] tracking-[.04em] sm:block">
            Academic Services
            <br />
            Layanan Akademik
          </small>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="ml-auto hidden items-center gap-[clamp(14px,2.4vw,40px)] lg:flex"
        >
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-go={item.href}
              className={cn(
                "text-[10.5px] font-medium uppercase tracking-[.06em] transition-opacity",
                isActive(item.href)
                  ? "opacity-100"
                  : "opacity-80 hover:opacity-100",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-5 lg:ml-0">
          <Link
            href="/login"
            className="signin text-[10.5px] font-medium uppercase tracking-[.06em] hover:opacity-80"
          >
            Masuk
          </Link>
          <Link
            href="/pesan"
            className="cta text-[10.5px] font-bold uppercase tracking-[.06em] before:content-['[_'] after:content-['_]']"
          >
            Pesan sekarang
          </Link>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(22,22,26,.28)] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {open ? (
        <div id="mobile-nav" className="border-t border-[rgba(22,22,26,.28)] bg-[#ececee] lg:hidden">
          <Container className="flex flex-col py-2">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "border-b border-[rgba(22,22,26,.28)] py-4 text-[10.5px] font-medium uppercase tracking-[.06em] transition-opacity",
                  isActive(item.href) ? "opacity-100" : "opacity-80",
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2 pb-2">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-[rgba(22,22,26,.28)] py-3 text-center text-[10.5px] font-bold uppercase tracking-[.06em]"
                >
                  Masuk
                </Link>
                <Link
                  href="/pesan"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-[#9b4f9f] py-3 text-center text-[10.5px] font-bold uppercase tracking-[.06em] text-white"
                >
                  Pesan sekarang
                </Link>
              </div>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
