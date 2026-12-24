"use client";

import { useMemo, useState } from "react";
import { calculateQuote } from "@/features/quote/calculate";
import { createDemoRateProvider, createLiveRateProvider, CurrencyCode, DEMO_CURRENCIES, LiveRateSnapshot, QuoteMode } from "@/features/quote/rates";
import { getAvailabilityUrl } from "@/config/site";

export interface QuoteCardProps {
  currency: CurrencyCode;
  mode: QuoteMode;
  amount: string;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onModeChange: (mode: QuoteMode) => void;
  onAmountChange: (amount: string) => void;
  snapshot?: LiveRateSnapshot | null;
  forceStatus?: "stale" | "missing";
  compact?: boolean;
  qaMode?: boolean;
}

export function QuoteCard({
  currency,
  mode,
  amount,
  onCurrencyChange,
  onModeChange,
  onAmountChange,
  snapshot,
  forceStatus,
  compact = false,
  qaMode = false,
}: QuoteCardProps) {
  const [activeStatus, setActiveStatus] = useState<"valid" | "stale" | "missing" | undefined>(forceStatus);
  const provider = useMemo(
    () => activeStatus
      ? createDemoRateProvider(activeStatus)
      : snapshot
        ? createLiveRateProvider(snapshot)
        : createDemoRateProvider(),
    [activeStatus, snapshot],
  );
  const rate = provider.getRate(currency);
  const status = provider.getStatus(currency);
  const appliedCents = mode === "buy" ? rate.sellCents : rate.buyCents;
  const quote = calculateQuote(amount, currency, mode, appliedCents, status);
  const updated = rate.updatedAt
    ? new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(rate.updatedAt))
    : "Sin fecha";
  const statusLabel = status === "valid"
    ? "Dato vigente"
    : status === "stale"
      ? "Dato vencido"
      : "Dato ausente";
  const isLive = Boolean(snapshot && !activeStatus);

  return (
    <section className={`quote-card${compact ? " quote-card--compact" : ""}`} id="cotizar" aria-labelledby="quote-title">
      <div className="quote-heading">
        <div>
          <span className="eyebrow">Cotizador</span>
          <h2 id="quote-title">Calcula tu cambio</h2>
        </div>
        <span className={`demo-badge${isLive ? " is-live" : ""}`}>
          {isLive ? "Referencia de mercado · Wilkinsonpc" : "Tasas propias de la mesa"}
        </span>
      </div>

      <div className="segment" aria-label="Tipo de operación">
        <button type="button" className={mode === "buy" ? "active" : ""} aria-pressed={mode === "buy"} onClick={() => onModeChange("buy")}>Quiero comprar</button>
        <button type="button" className={mode === "sell" ? "active" : ""} aria-pressed={mode === "sell"} onClick={() => onModeChange("sell")}>Quiero vender</button>
      </div>

      <label className="amount-label" htmlFor="quote-amount">Monto en moneda extranjera</label>
      <div className="amount-row">
        <input
          id="quote-amount"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          placeholder="Ej. 500"
          aria-describedby="quote-message"
        />
        <label className="sr-only" htmlFor="quote-currency">Moneda</label>
        <input
          id="quote-currency"
          list="currency-options"
          value={currency}
          onChange={(event) => {
            const query = event.target.value.trim().toLowerCase();
            const match = DEMO_CURRENCIES.find((item) =>
              item.code.toLowerCase() === query || item.name.toLowerCase() === query,
            );
            if (match) onCurrencyChange(match.code);
          }}
        />
        <datalist id="currency-options">
          {DEMO_CURRENCIES.map((item) => (
            <option key={item.code} value={item.code} label={item.name} />
          ))}
        </datalist>
      </div>

      <div className="amount-shortcuts" aria-label="Atajos de monto en divisa extranjera">
        {[100, 500, 1000].map((value) => (
          <button type="button" key={value} onClick={() => onAmountChange(String(value))}>{value}</button>
        ))}
      </div>

      <div className="quote-results" aria-live="polite">
        <div>
          <span>Entregas</span>
          <strong>{quote.delivered}</strong>
        </div>

        <button
          className="invert-operation"
          type="button"
          onClick={() => onModeChange(mode === "buy" ? "sell" : "buy")}
        >
          Invertir operación
        </button>
        <div data-receives>
          <span>Recibes <i className="target-dot" aria-hidden="true" /></span>
          <strong>{quote.received}</strong>
        </div>
      </div>

      <p id="quote-message" className={quote.message ? "quote-message is-alert" : "quote-message"}>
        {quote.message || (quote.kind === "valid"
          ? `${isLive ? "Conversión estimada" : "Tasa aplicada"}: ${quote.appliedRate}`
          : "Ingresa un monto para calcular")}
      </p>
      <div className="quote-meta">
        <span data-rate-status={status}>{statusLabel} · {updated} · Bogotá</span>
        <span>{currency} / COP</span>
      </div>
      {isLive && (
        <a className="quote-source" href={snapshot?.sourceUrl} target="_blank" rel="noreferrer">
          Referencia de mercado · comprobación cada minuto
        </a>
      )}
      <a className="quote-confirm" href={getAvailabilityUrl(currency)} target="_blank" rel="noreferrer">
        Consultar disponibilidad · {currency}
      </a>

      {qaMode && (
        <details className="rate-simulators">
          <summary>Simular estado de tasa (QA)</summary>
          <div>
            <button type="button" onClick={() => setActiveStatus("valid")}>Tasa vigente</button>
            <button type="button" onClick={() => setActiveStatus("stale")}>Tasa vencida</button>
            <button type="button" onClick={() => setActiveStatus("missing")}>Tasa ausente</button>
          </div>
        </details>
      )}
    </section>
  );
}
