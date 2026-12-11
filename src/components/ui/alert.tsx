import {
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("flex gap-3 rounded-xl border p-4 text-sm", {
  variants: {
    variant: {
      info: "border-secondary/30 bg-secondary-soft text-foreground",
      success: "border-success/30 bg-success/10 text-foreground",
      warning: "border-warning/30 bg-warning/10 text-foreground",
      danger: "border-danger/30 bg-danger/10 text-foreground",
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

const iconByVariant: Record<
  NonNullable<VariantProps<typeof alertVariants>["variant"]>,
  LucideIcon
> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
};

const iconColorByVariant: Record<
  NonNullable<VariantProps<typeof alertVariants>["variant"]>,
  string
> = {
  info: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

export function Alert({
  variant,
  title,
  className,
  children,
}: {
  title?: string;
  className?: string;
  children?: React.ReactNode;
} & VariantProps<typeof alertVariants>) {
  const resolvedVariant = variant ?? "info";
  const Icon = iconByVariant[resolvedVariant];

  return (
    <div role="status" className={cn(alertVariants({ variant }), className)}>
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconColorByVariant[resolvedVariant])} />
      <div className="flex flex-col gap-1">
        {title ? <p className="font-medium text-foreground">{title}</p> : null}
        {children ? <div className="text-muted">{children}</div> : null}
      </div>
    </div>
  );
}
