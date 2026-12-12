"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { Container } from "@/components/ui/container";
import { mainNav, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-all duration-200",
        scrolled
          ? "border-slate-200/90 bg-white/92 shadow-sm backdrop-blur-md"
          : "border-slate-200/60 bg-white/80 backdrop-blur-md",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-[72px] xl:max-w-7xl">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 transition-opacity hover:opacity-90"
          aria-label={siteConfig.name}
        >
          <Image
            src="/pustakin.png"
            alt=""
            width={38}
            height={38}
            priority
            className="h-9 w-9 shrink-0 rounded-xl border border-slate-200/80 bg-white object-contain p-0.5 shadow-xs"
          />
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 leading-none">
              {siteConfig.name}
            </span>
            <span className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-blue-700 leading-none">
              Layanan Akademik
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 xl:flex"
        >
          {mainNav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-blue-50 font-semibold text-blue-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
          <Link
            href="/lacak"
            className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            Lacak Pesanan
          </Link>
          <Link
            href="/login"
            className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            Masuk
          </Link>
          <Link
            href="/pesan"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition-all hover:bg-blue-800 hover:-translate-y-0.5"
          >
            Pesan Sekarang
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {open ? (
        <div
          id="mobile-nav"
          className="border-t border-slate-200 bg-white xl:hidden"
        >
          <Container className="flex flex-col py-3">
            {mainNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-blue-50 font-semibold text-blue-800"
                      : "text-slate-700 hover:bg-slate-50",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/lacak"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Lacak Pesanan
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3 pb-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full border border-slate-200 bg-white py-2.5 text-center text-sm font-semibold text-slate-700"
              >
                Masuk
              </Link>
              <Link
                href="/pesan"
                onClick={() => setOpen(false)}
                className="rounded-full bg-blue-700 py-2.5 text-center text-sm font-semibold text-white"
              >
                Pesan Sekarang
              </Link>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
