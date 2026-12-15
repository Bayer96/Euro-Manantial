export type CurrencyCode = "USD" | "EUR" | "MXN";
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
  USD: { name: "Dólar estadounidense", buyCents: 401250n, sellCents: 405025n, updatedAt: null },
  EUR: { name: "Euro", buyCents: 430000n, sellCents: 434500n, updatedAt: null },
  MXN: { name: "Peso mexicano", buyCents: 22000n, sellCents: 22500n, updatedAt: null },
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
