import { Check, CircleDot, Dot } from "lucide-react";
import { orderStatusMeta, orderTimelineSteps, type Order } from "@/types/order";
import { cn } from "@/lib/utils";

/**
 * Stepper tahapan utama pesanan (PRD 5.4). Tahapan yang sudah dilalui ditandai
 * centang, tahapan aktif disorot, dan tahapan berikutnya ditampilkan redup.
 */
export function OrderTimeline({ order }: { order: Order }) {
  const reached = new Set(order.statusLogs.map((log) => log.newStatus));

  return (
    <ol className="flex flex-col">
      {orderTimelineSteps.map((step, index) => {
        const isCurrent = step === order.status;
        const isDone = reached.has(step) && !isCurrent;
        const isLast = index === orderTimelineSteps.length - 1;
        const meta = orderStatusMeta[step];

        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : isDone
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-border bg-surface text-muted",
                )}
                aria-hidden="true"
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isCurrent ? (
                  <CircleDot className="h-3.5 w-3.5" />
                ) : (
                  <Dot className="h-4 w-4" />
                )}
              </span>
              {!isLast ? (
                <span
                  className={cn(
                    "w-px flex-1",
                    isDone || isCurrent ? "bg-success/30" : "bg-border",
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <div className={cn("pb-5", isLast && "pb-0")}>
              <p
                className={cn(
                  "text-sm font-medium",
                  isCurrent
                    ? "text-foreground"
                    : isDone
                      ? "text-foreground"
                      : "text-muted",
                )}
              >
                {meta.label}
                {isCurrent ? (
                  <span className="ml-2 text-xs font-normal text-secondary">
                    Tahap saat ini
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-muted">{meta.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
