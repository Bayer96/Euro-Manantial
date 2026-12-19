import { CurrencyCode, QuoteMode, RateStatus } from "./rates";

export interface QuoteResult {
  kind: "empty" | "invalid" | "zero" | "negative" | "valid" | "stale" | "missing";
  delivered: string;
  received: string;
  foreignCurrency: CurrencyCode;
  copCurrency: "COP";
  appliedRate: string | null;
  message?: string;
}

function parseFixedAmount(input: string): { cents: bigint } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (!/^[-+]?(?:\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,]\d{0,2})?$/.test(trimmed)) return null;
  const negative = trimmed.startsWith("-");
  const unsigned = trimmed.replace(/^[-+]/, "");
  const lastComma = unsigned.lastIndexOf(",");
  const lastDot = unsigned.lastIndexOf(".");
  const decimalSeparator = lastComma > lastDot ? "," : ".";
  const separatorIndex = decimalSeparator === "," ? lastComma : lastDot;
  const hasDecimal = (unsigned.match(/[.,]/g)?.length ?? 0) > 0 &&
    unsigned.slice(separatorIndex + 1).length <= 2;
  const normalized = hasDecimal
    ? unsigned.slice(0, separatorIndex).replace(/[.,]/g, "") +
      "." +
      unsigned.slice(separatorIndex + 1)
    : unsigned.replace(/[.,]/g, "");
  if (!/^\d+(?:\.\d{0,2})?$/.test(normalized)) return null;
  const [whole, fraction = ""] = normalized.split(".");
  const normalizedFraction = (fraction + "00").slice(0, 2);
  return { cents: (BigInt(whole || "0") * 100n + BigInt(normalizedFraction)) * (negative ? -1n : 1n) };
}

export function calculateQuote(
  input: string,
  currency: CurrencyCode,
  mode: QuoteMode,
  rateCents: bigint | null,
  status: RateStatus,
): QuoteResult {
  if (status === "stale") {
    return { kind: "stale", delivered: "—", received: "—", foreignCurrency: currency, copCurrency: "COP", appliedRate: null, message: "Consultar tasa" };
  }
  if (status === "missing" || rateCents === null) {
    return { kind: "missing", delivered: "—", received: "—", foreignCurrency: currency, copCurrency: "COP", appliedRate: null, message: "Consultar tasa" };
  }
  if (!input.trim()) {
    return { kind: "empty", delivered: "—", received: "—", foreignCurrency: currency, copCurrency: "COP", appliedRate: null };
  }
  const parsed = parseFixedAmount(input);
  if (!parsed) {
    return { kind: "invalid", delivered: "—", received: "—", foreignCurrency: currency, copCurrency: "COP", appliedRate: null, message: "Ingresa un monto válido" };
  }
  if (parsed.cents < 0n) {
    return { kind: "negative", delivered: "—", received: "—", foreignCurrency: currency, copCurrency: "COP", appliedRate: null, message: "El monto no puede ser negativo" };
  }
  if (parsed.cents === 0n) {
    return { kind: "zero", delivered: "—", received: "—", foreignCurrency: currency, copCurrency: "COP", appliedRate: null, message: "Ingresa un monto mayor a cero" };
  }

  // amountCents / 100 * rateCents / 100 = COP decimal; se redondea a COP entero por mitad hacia arriba.
  const numerator = parsed.cents * rateCents;
  const quotient = numerator / 10000n;
  const remainder = numerator % 10000n;
  const copWhole = quotient + (remainder >= 5000n ? 1n : 0n);
  const formattedCop = copWhole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const formattedRate = (rateCents / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") +
    (rateCents % 100n === 0n ? "" : "," + (rateCents % 100n).toString().padStart(2, "0"));

  if (mode === "buy") {
    return { kind: "valid", delivered: `${formattedCop} COP`, received: `${input.trim()} ${currency}`, foreignCurrency: currency, copCurrency: "COP", appliedRate: `${formattedRate} COP/${currency}` };
  }
  return { kind: "valid", delivered: `${input.trim()} ${currency}`, received: `${formattedCop} COP`, foreignCurrency: currency, copCurrency: "COP", appliedRate: `${formattedRate} COP/${currency}` };
}
