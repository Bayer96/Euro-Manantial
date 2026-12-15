export type CurrencyCode = "USD" | "EUR" | "MXN" | "CAD" | "SOL" | "AUD" | "BRL" | "GBP" | "DOP" | "CLP" | "CHF" | "ARS";
export type QuoteMode = "buy" | "sell";
export type RateStatus = "valid" | "stale" | "missing";

export interface CurrencyRate {
  code: CurrencyCode;
  name: string;
  buyCents: bigint | null;
  sellCents: bigint | null;
  updatedAt: string | null;
}

export interface RateProvider {
  getRate(code: CurrencyCode): CurrencyRate;
  getStatus(code: CurrencyCode): RateStatus;
  getUpdatedAt(code: CurrencyCode): string | null;
}

const DEMO_RATES: Record<CurrencyCode, Omit<CurrencyRate, "code" | "name"> & { name: string }> = {
  USD: { name: "Dólar estadounidense", buyCents: 335000n, sellCents: 345000n, updatedAt: null },
  EUR: { name: "Euro", buyCents: 365000n, sellCents: 375000n, updatedAt: null },
  MXN: { name: "Peso mexicano", buyCents: 17000n, sellCents: 18500n, updatedAt: null },
  CAD: { name: "Dólar canadiense", buyCents: 220000n, sellCents: 235000n, updatedAt: null },
  SOL: { name: "Sol peruano", buyCents: 95000n, sellCents: 101000n, updatedAt: null },
  AUD: { name: "Dólar australiano", buyCents: 214000n, sellCents: 228000n, updatedAt: null },
  BRL: { name: "Real brasileño", buyCents: 58000n, sellCents: 67000n, updatedAt: null },
  GBP: { name: "Libra esterlina", buyCents: 420000n, sellCents: 440000n, updatedAt: null },
  DOP: { name: "Peso dominicano", buyCents: 4500n, sellCents: 6000n, updatedAt: null },
  CLP: { name: "Peso chileno", buyCents: 300n, sellCents: 380n, updatedAt: null },
  CHF: { name: "Franco suizo", buyCents: 370000n, sellCents: 419000n, updatedAt: null },
  ARS: { name: "Peso argentino", buyCents: 200n, sellCents: 310n, updatedAt: null },
};

export function createDemoRateProvider(forceStatus?: "stale" | "missing"): RateProvider {
  const now = Date.parse("2026-12-15T14:58:01.166Z");
  const bogotaTime = new Date(now).toISOString();

  return {
    getRate(code) {
      const source = DEMO_RATES[code];
      let buyCents = source.buyCents;
      let sellCents = source.sellCents;
      let updatedAt: string | null = bogotaTime;

      if (forceStatus === "stale") updatedAt = new Date(now - 20 * 60 * 1000).toISOString();
      if (forceStatus === "missing" && code === "USD") {
        buyCents = null;
        sellCents = null;
        updatedAt = null;
      }

      return { code, name: source.name, buyCents, sellCents, updatedAt };
    },
    getStatus(code) {
      if (forceStatus) return forceStatus;
      const rate = DEMO_RATES[code];
      if (rate.buyCents === null || rate.sellCents === null) return "missing";
      return "valid";
    },
    getUpdatedAt(code) {
      return this.getRate(code).updatedAt;
    },
  };
}
