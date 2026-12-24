"use client";

import { useMemo, useState } from "react";
import { calculateQuote } from "@/features/quote/calculate";
import { createDemoRateProvider, createLiveRateProvider, CurrencyCode, LiveRateSnapshot, QuoteMode } from "@/features/quote/rates";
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
}: QuoteCardProps) {
  const [activeStatus, setActiveStatus] = useState<"stale" | "missing" | undefined>(forceStatus);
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
    ? new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(rate.updatedAt))
    : "—";

  return (
    <section className={`quote-card${compact ? " quote-card--compact" : ""}`} id="cotizar" aria-labelledby="quote-title">
      <div className="quote-heading">
        <div>
          <span className="eyebrow">Cotizador</span>
          <h2 id="quote-title">Calcula tu cambio</h2>
        </div>
        <span className={`demo-badge${snapshot ? " is-live" : ""}`}>
          {snapshot ? "Tasas globales · Wilkinsonpc" : "Tasas de demostración"}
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
        <select id="quote-currency" value={currency} onChange={(event) => onCurrencyChange(event.target.value as CurrencyCode)}>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="MXN">MXN</option>
          <option value="CAD">CAD</option>
          <option value="PEN">PEN</option>
          <option value="AUD">AUD</option>
          <option value="BRL">BRL</option>
          <option value="GBP">GBP</option>
          <option value="DOP">DOP</option>
          <option value="CLP">CLP</option>
          <option value="CHF">CHF</option>
          <option value="ARS">ARS</option>
        </select>
      </div>

      <div className="quote-results" aria-live="polite">
        <div>
          <span>Entregas</span>
          <strong>{quote.delivered}</strong>
        </div>
        <div data-receives>
          <span>Recibes <i className="target-dot" aria-hidden="true" /></span>
          <strong>{quote.received}</strong>
        </div>
      </div>

      <p id="quote-message" className={quote.message ? "quote-message is-alert" : "quote-message"}>
        {quote.message || (quote.kind === "valid" ? `Tasa aplicada: ${quote.appliedRate}` : "Ingresa un monto para calcular")}
      </p>
      <div className="quote-meta">
        <span>Actualización: {updated} · Bogotá</span>
        <span>{currency} / COP</span>
      </div>
      {snapshot && (
        <a className="quote-source" href={snapshot.sourceUrl} target="_blank" rel="noreferrer">
          Fuente global · actualización cada minuto
        </a>
      )}
      <a className="quote-confirm" href={getAvailabilityUrl(currency)} target="_blank" rel="noreferrer">
        Consultar disponibilidad · {currency}
      </a>

      <details className="rate-simulators">
        <summary>Simular estado de tasa</summary>
        <div>
          <button type="button" onClick={() => setActiveStatus(undefined)}>Tasa vigente</button>
          <button type="button" onClick={() => setActiveStatus("stale")}>Tasa vencida</button>
          <button type="button" onClick={() => setActiveStatus("missing")}>Tasa ausente</button>
        </div>
      </details>
    </section>
  );
}
