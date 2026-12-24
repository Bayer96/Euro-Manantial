"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CurrencyCode } from "@/features/quote/rates";
import { HistoryPoint, summarizeHistory } from "@/features/quote/history";

const ranges = ["7D", "30D", "90D", "1Y"] as const;
type Range = (typeof ranges)[number];

interface HistoryResponse {
  status: "ok";
  source: "Frankfurter";
  sourceUrl: string;
  currency: CurrencyCode;
  range: Range;
  points: HistoryPoint[];
}

interface HistoryPanelProps {
  currency: CurrencyCode;
}

function formatDay(day: string) {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
  }).format(new Date(`${day}T00:00:00Z`));
}

function formatRate(value: number) {
  return value.toLocaleString("es-CO", { maximumFractionDigits: 2 });
}

export function HistoryPanel({ currency }: HistoryPanelProps) {
  const [range, setRange] = useState<Range>("30D");
  const [points, setPoints] = useState<HistoryPoint[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setStatus("loading");
      try {
        const response = await fetch(`/api/history?currency=${currency}&range=${range}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Historia no disponible");
        const json = await response.json() as HistoryResponse;
        setPoints(json.points);
        setStatus("ok");
      } catch {
        if (controller.signal.aborted) return;
        setPoints([]);
        setStatus("error");
      }
    };
    load();
    return () => controller.abort();
  }, [currency, range]);

  const summary = useMemo(() => summarizeHistory(points), [points]);
  const chartPoints = useMemo(() => points.map((point) => ({
    ...point,
    timestamp: Date.parse(`${point.day}T00:00:00Z`),
  })), [points]);

  return (
    <section className="history-panel" aria-labelledby="history-title">
      <div className="history-heading">
        <div>
          <span>Histórico</span>
          <h2 id="history-title">{currency} / COP</h2>
        </div>
        <div className="history-ranges" aria-label="Periodo histórico">
          {ranges.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={range === item}
              onClick={() => setRange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" && <p className="history-state">Actualizando histórico...</p>}
      {status === "error" && (
        <p className="history-state">Sin cobertura suficiente. Puedes seguir usando el conversor y la tabla.</p>
      )}
      {status === "ok" && points.length === 1 && (
        <p className="history-state">Lectura puntual: {formatRate(points[0].copPerUnit)} COP por 1 {currency}.</p>
      )}
      {status === "ok" && points.length > 1 && (
        <>
          <div className="history-chart" aria-label={`Histórico ${currency} / COP`}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartPoints}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis
                  type="number"
                  dataKey="timestamp"
                  scale="time"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(value) => formatDay(new Date(Number(value)).toISOString().slice(0, 10))}
                />
                <YAxis width={68} tickFormatter={formatRate} />
                <Tooltip
                  labelFormatter={(value) => formatDay(new Date(Number(value)).toISOString().slice(0, 10))}
                  formatter={(value) => [formatRate(Number(value)), "COP por unidad"]}
                />
                <Line
                  type="linear"
                  dataKey="copPerUnit"
                  stroke="var(--action)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {summary && (
            <dl className="history-summary">
              <div><dt>Máximo</dt><dd>{formatRate(summary.high)}</dd></div>
              <div><dt>Mínimo</dt><dd>{formatRate(summary.low)}</dd></div>
              <div><dt>Promedio</dt><dd>{formatRate(summary.average)}</dd></div>
              <div><dt>Cambio</dt><dd>{summary.changePct === null ? "—" : `${summary.changePct >= 0 ? "+" : ""}${summary.changePct.toFixed(2)}%`}</dd></div>
            </dl>
          )}
          <p className="history-source">Fuente: Frankfurter · {summary?.from} a {summary?.to} · {summary?.observations} observaciones</p>
        </>
      )}
    </section>
  );
}
