export interface HistoryPoint {
  day: string;
  copPerUnit: number;
}

export function parseFrankfurterHistory(input: unknown, currency: string): HistoryPoint[] {
  const points: HistoryPoint[] = [];
  if (Array.isArray(input)) {
    input.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const row = item as { date?: unknown; base?: unknown; quote?: unknown; rate?: unknown };
      if (
        row.base === currency &&
        row.quote === "COP" &&
        typeof row.date === "string" &&
        typeof row.rate === "number" &&
        Number.isFinite(row.rate) &&
        row.rate > 0
      ) {
        points.push({ day: row.date, copPerUnit: row.rate });
      }
    });
  } else if (input && typeof input === "object") {
    const rates = (input as { rates?: unknown }).rates;
    if (rates && typeof rates === "object") {
      Object.entries(rates as Record<string, unknown>).forEach(([day, values]) => {
        if (!values || typeof values !== "object") return;
        const value = (values as Record<string, unknown>).COP;
        if (typeof value === "number" && Number.isFinite(value) && value > 0) {
          points.push({ day, copPerUnit: value });
        }
      });
    }
  }
  const normalized = points
    .filter(({ day }) => /^\d{4}-\d{2}-\d{2}$/.test(day))
    .sort((a, b) => a.day.localeCompare(b.day));
  const unique = new Map(normalized.map((point) => [point.day, point]));
  return Array.from(unique.values());
}

export function summarizeHistory(points: readonly HistoryPoint[]) {
  const first = points[0];
  if (!first) return null;
  const last = points[points.length - 1];
  let high = first.copPerUnit;
  let low = first.copPerUnit;
  let total = 0;
  for (const point of points) {
    high = Math.max(high, point.copPerUnit);
    low = Math.min(low, point.copPerUnit);
    total += point.copPerUnit;
  }
  return {
    high,
    low,
    average: total / points.length,
    changePct: points.length > 1 ? ((last.copPerUnit / first.copPerUnit) - 1) * 100 : null,
    from: first.day,
    to: last.day,
    observations: points.length,
  };
}
