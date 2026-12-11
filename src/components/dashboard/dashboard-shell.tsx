"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

const navItems: NavItem[] = [
  { label: "Ringkasan", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Pesanan", href: "/dashboard/pesanan", icon: ClipboardList },
  { label: "Buat Pesanan", href: "/dashboard/pesan", icon: PlusCircle },
  { label: "Pembayaran", href: "/dashboard/pembayaran", icon: CreditCard },
  { label: "Dokumen", href: "/dashboard/dokumen", icon: FileText },
  { label: "Profil", href: "/dashboard/profil", icon: User },
];

function useIsActive() {
  const pathname = usePathname();
  return (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const isActive = useIsActive();

  return (
    <nav aria-label="Navigasi portal" className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-muted-soft hover:text-foreground",
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  customerName,
  customerEmail,
  unreadCount,
  children,
}: {
  customerName: string;
  customerEmail: string;
  unreadCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const initial = customerName.trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-full bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Logo />
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          <NavLinks />
        </div>
        <div className="flex flex-col gap-2 border-t border-border p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-muted-soft hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Lihat website
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-muted-soft hover:text-foreground"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/85 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground"
                aria-expanded={open}
                aria-controls="dashboard-mobile-nav"
                aria-label={open ? "Tutup menu" : "Buka menu"}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <Logo />
            </div>

            <p className="hidden text-sm font-medium text-foreground lg:block">
              Portal Pelanggan
            </p>

            <div className="flex items-center gap-3">
              <Link
                href="/dashboard#notifikasi"
                className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted-soft"
                aria-label={`Notifikasi, ${unreadCount} belum dibaca`}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-semibold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </Link>

              <Link
                href="/dashboard/profil"
                className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 transition-colors hover:bg-muted-soft"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initial}
                </span>
                <span className="hidden flex-col leading-tight sm:flex">
                  <span className="text-xs font-medium text-foreground">{customerName}</span>
                  <span className="text-[11px] text-muted">{customerEmail}</span>
                </span>
              </Link>
            </div>
          </div>

          {open ? (
            <div id="dashboard-mobile-nav" className="border-t border-border bg-surface lg:hidden">
              <div className="flex flex-col gap-2 p-4">
                <NavLinks onNavigate={() => setOpen(false)} />
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Website
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Keluar
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

export function DashboardPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 gap-2">{action}</div> : null}
    </div>
  );
}
