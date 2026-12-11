import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/services/service-icon";
import { formatRupiah } from "@/lib/format";
import { getStartingPrice } from "@/lib/data/services";
import { pricingTypeLabel, type Service } from "@/types/catalog";

export function ServiceCard({
  service,
  categoryName,
}: {
  service: Service;
  categoryName?: string;
}) {
  const startingPrice = getStartingPrice(service);
  const isQuotation = service.pricingType === "custom_quote";

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[var(--shadow-card)]">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
          <ServiceIcon slug={service.slug} className="h-5 w-5" />
        </span>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {service.isPopular ? <Badge variant="secondary">Populer</Badge> : null}
          {service.isFeatured ? <Badge variant="primary">Unggulan</Badge> : null}
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        {categoryName ? (
          <span className="label-micro text-muted">{categoryName}</span>
        ) : null}
        <h3 className="mt-2 text-lg font-semibold text-foreground">
          <Link href={`/layanan/${service.slug}`} className="hover:text-secondary">
            {service.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">
          {service.shortDescription}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
          <div className="flex flex-col gap-1">
            <dt className="label-micro text-muted">
              {isQuotation ? "Harga" : pricingTypeLabel[service.pricingType]}
            </dt>
            <dd className="font-semibold text-foreground">
              {isQuotation ? "Penawaran khusus" : formatRupiah(startingPrice)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="label-micro text-muted">Estimasi</dt>
            <dd className="flex items-center gap-1.5 font-medium text-foreground">
              <Clock className="h-3.5 w-3.5 text-muted" />
              {service.estimatedDuration}
            </dd>
          </div>
        </dl>
      </div>

      <Link
        href={`/layanan/${service.slug}`}
        className="label-micro mt-6 inline-flex items-center gap-1.5 text-secondary"
      >
        Lihat detail layanan
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
