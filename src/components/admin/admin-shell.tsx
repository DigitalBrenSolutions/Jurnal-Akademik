"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  UserCog,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { logoutAction } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { hasAnyPermission, type Permission } from "@/lib/permissions";
import { staffRoleLabel, type StaffRole } from "@/types/admin";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission: Permission;
  exact?: boolean;
}

/**
 * Menu portal admin. Setiap butir dipetakan ke satu permission (PRD 7.3)
 * sehingga visibilitas menu mengikuti hak akses role, bukan hardcode role.
 */
const navItems: NavItem[] = [
  { label: "Ringkasan", href: "/admin", icon: LayoutDashboard, permission: "dashboard.view", exact: true },
  { label: "Pesanan", href: "/admin/pesanan", icon: ClipboardList, permission: "orders.view" },
  { label: "Layanan", href: "/admin/layanan", icon: Boxes, permission: "services.view" },
  { label: "Pembayaran", href: "/admin/pembayaran", icon: CreditCard, permission: "payments.view" },
  { label: "Pelanggan", href: "/admin/pelanggan", icon: Users, permission: "customers.view" },
  { label: "Dokumen", href: "/admin/dokumen", icon: FileText, permission: "documents.view" },
  { label: "Staf", href: "/admin/staf", icon: UserCog, permission: "staff.view" },
  { label: "Laporan", href: "/admin/laporan", icon: ScrollText, permission: "reports.view" },
  { label: "Notifikasi", href: "/admin/notifikasi", icon: Bell, permission: "dashboard.view" },
  { label: "Pengaturan", href: "/admin/pengaturan", icon: Settings, permission: "settings.view" },
  { label: "Audit Log", href: "/admin/audit-log", icon: ShieldCheck, permission: "audit_logs.view" },
];

function useIsActive() {
  const pathname = usePathname();
  return (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavLinks({
  role,
  collapsed = false,
  onNavigate,
}: {
  role: StaffRole;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const isActive = useIsActive();
  const visible = navItems.filter((item) => hasAnyPermission(role, [item.permission]));

  return (
    <nav aria-label="Navigasi portal admin" className="flex flex-col gap-1">
      {visible.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            title={collapsed ? item.label : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              collapsed && "justify-center px-0",
              active
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-muted-soft hover:text-foreground",
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {collapsed ? null : item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  staffName,
  staffEmail,
  role,
  unreadCount,
  children,
}: {
  staffName: string;
  staffEmail: string;
  role: StaffRole;
  unreadCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const initial = staffName.trim().charAt(0).toUpperCase();

  return (
    <div
      className={cn(
        "min-h-full bg-background lg:grid",
        collapsed
          ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]"
          : "lg:grid-cols-[16rem_minmax(0,1fr)]",
      )}
    >
      <aside className="hidden border-r border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div
          className={cn(
            "flex h-16 items-center border-b border-border",
            collapsed ? "justify-center px-2" : "justify-between gap-2 px-5",
          )}
        >
          {collapsed ? null : <Logo />}
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            title={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:bg-muted-soft hover:text-foreground"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          <NavLinks role={role} collapsed={collapsed} />
        </div>
        <div className="flex flex-col gap-2 border-t border-border p-4">
          <Link
            href="/"
            aria-label="Lihat website"
            title={collapsed ? "Lihat website" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-muted-soft hover:text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            {collapsed ? null : "Lihat website"}
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              aria-label="Keluar"
              title={collapsed ? "Keluar" : undefined}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-muted-soft hover:text-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              {collapsed ? null : "Keluar"}
            </button>
          </form>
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
                aria-controls="admin-mobile-nav"
                aria-label={open ? "Tutup menu" : "Buka menu"}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <Logo />
            </div>

            <div className="ml-auto flex items-center gap-3">
              <Link
                href="/admin/notifikasi"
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

              <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initial}
                </span>
                <span className="hidden flex-col leading-tight sm:flex">
                  <span className="text-xs font-medium text-foreground">{staffName}</span>
                  <span className="text-[11px] text-muted">{staffEmail}</span>
                </span>
              </div>
            </div>
          </div>

          {open ? (
            <div id="admin-mobile-nav" className="border-t border-border bg-surface lg:hidden">
              <div className="flex flex-col gap-3 p-4">
                <Badge variant="primary" className="w-fit">
                  {staffRoleLabel[role]}
                </Badge>
                <NavLinks role={role} onNavigate={() => setOpen(false)} />
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Website
                  </Link>
                  <form action={logoutAction} className="contents">
                    <button
                      type="submit"
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Keluar
                    </button>
                  </form>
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

export function AdminPageHeader({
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
