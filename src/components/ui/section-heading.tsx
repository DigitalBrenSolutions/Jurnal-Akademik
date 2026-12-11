import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? <span className="label-micro text-muted">{eyebrow}</span> : null}
      <h2 className="text-3xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className={cn("max-w-2xl text-sm text-muted sm:text-base")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
