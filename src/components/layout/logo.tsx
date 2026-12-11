import Link from "next/link";
import Image from "next/image";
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
      <Image
        src="/pustakin.png"
        alt=""
        width={36}
        height={36}
        className="h-9 w-9 shrink-0 rounded-lg object-contain"
      />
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
