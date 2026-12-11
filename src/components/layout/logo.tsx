import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  variant = "dark",
}: {
  className?: string;
  variant?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label={`${siteConfig.name} — beranda`}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg",
          variant === "dark" ? "bg-primary text-primary-foreground" : "bg-white/10 text-white",
        )}
      >
        <GraduationCap className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-sm font-semibold tracking-tight",
            variant === "dark" ? "text-foreground" : "text-white",
          )}
        >
          {siteConfig.name}
        </span>
        <span
          className={cn(
            "text-[11px]",
            variant === "dark" ? "text-muted" : "text-white/60",
          )}
        >
          Layanan Akademik
        </span>
      </span>
    </Link>
  );
}
