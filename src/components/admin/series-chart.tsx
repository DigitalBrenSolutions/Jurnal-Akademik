import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SeriesPoint } from "@/types/admin";

/**
 * Grafik batang sederhana tanpa dependensi tambahan (PRD 6.1 — grafik
 * pendapatan & pesanan). Nilai dihitung dari data agregasi, bukan angka tetap.
 */
export function SeriesBarChart({
  title,
  description,
  points,
  formatValue = (value) => value.toLocaleString("id-ID"),
}: {
  title: string;
  description?: string;
  points: SeriesPoint[];
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(...points.map((point) => point.value), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
      </CardHeader>
      <CardContent>
        {points.length === 0 ? (
          <p className="text-sm text-muted">Belum ada data pada rentang ini.</p>
        ) : (
          <div className="flex items-end gap-2 sm:gap-3">
            {points.map((point) => {
              const height = Math.round((point.value / max) * 100);
              return (
                <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-medium text-muted">
                    {formatValue(point.value)}
                  </span>
                  <div
                    className="flex w-full items-end justify-center rounded-lg bg-muted-soft"
                    style={{ height: "8rem" }}
                    role="img"
                    aria-label={`${point.label}: ${formatValue(point.value)}`}
                  >
                    <div
                      className="w-full rounded-lg bg-secondary/70"
                      style={{ height: `${Math.max(height, 2)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted">{point.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
