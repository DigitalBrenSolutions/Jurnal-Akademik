import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  accentWord,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  accentWord?: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2.5",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="text-2xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
        {title}{" "}
        {accentWord ? (
          <span className="font-editorial font-bold text-emerald-700">
            {accentWord}
          </span>
        ) : null}
      </h2>
      {description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
