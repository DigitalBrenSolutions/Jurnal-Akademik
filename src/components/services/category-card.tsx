import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceIcon } from "@/components/services/service-icon";
import type { ServiceCategory } from "@/types/catalog";

export function CategoryCard({
  category,
  serviceCount,
}: {
  category: ServiceCategory;
  serviceCount: number;
}) {
  return (
    <Link
      href={`/layanan?kategori=${category.slug}`}
      className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[var(--shadow-card)]"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
        <ServiceIcon slug={category.slug} className="h-5 w-5" />
      </span>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">{category.name}</h3>
        <ArrowUpRight className="h-4 w-4 text-muted transition-colors group-hover:text-secondary" />
      </div>
      <p className="text-sm text-muted">{category.description}</p>
      <span className="label-micro mt-auto border-t border-border pt-3 text-muted">
        {serviceCount} layanan
      </span>
    </Link>
  );
}
