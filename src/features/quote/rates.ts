const DEMO_RATE_DATA = {
  USD: { name: "Dólar estadounidense", buyCents: 333000n, sellCents: 343000n },
  EUR: { name: "Euro", buyCents: 366000n, sellCents: 376000n },
  MXN: { name: "Peso mexicano", buyCents: 17000n, sellCents: 18500n },
  CAD: { name: "Dólar canadiense", buyCents: 218000n, sellCents: 233000n },
  PEN: { name: "Sol peruano", buyCents: 95000n, sellCents: 101000n },
  AUD: { name: "Dólar australiano", buyCents: 214000n, sellCents: 228000n },
  BRL: { name: "Real brasileño", buyCents: 58000n, sellCents: 67000n },
  GBP: { name: "Libra esterlina", buyCents: 420000n, sellCents: 440000n },
  DOP: { name: "Peso dominicano", buyCents: 4500n, sellCents: 6000n },
  CLP: { name: "Peso chileno", buyCents: 300n, sellCents: 380n },
  CHF: { name: "Franco suizo", buyCents: 370000n, sellCents: 413000n },
  ARS: { name: "Peso argentino", buyCents: 200n, sellCents: 310n },
} as const;

export type CurrencyCode = keyof typeof DEMO_RATE_DATA;
export type QuoteMode = "buy" | "sell";
export type RateStatus = "valid" | "stale" | "missing";

export const DEMO_CURRENCIES = (Object.keys(DEMO_RATE_DATA) as CurrencyCode[]).map((code) => ({
  code,
  name: DEMO_RATE_DATA[code].name,
}));

export interface CurrencyRate {
  code: CurrencyCode;
  name: string;
  buyCents: bigint | null;
  sellCents: bigint | null;
  updatedAt: string | null;
}

export interface LiveRateSnapshot {
  source: "Wilkinsonpc";
  sourceUrl: string;
  fetchedAt: string;
  updatedAt: string;
  rates: Partial<Record<CurrencyCode, {
    buyCents: bigint;
    sellCents: bigint;
    updatedAt: string;
  }>>;
}

export interface RateProvider {
  getRate(code: CurrencyCode): CurrencyRate;
  getStatus(code: CurrencyCode): RateStatus;
  getUpdatedAt(code: CurrencyCode): string | null;
}

export function createDemoRateProvider(forceStatus?: "valid" | "stale" | "missing"): RateProvider {
  const now = Date.parse("2026-12-19T14:49:00Z");
  const bogotaTime = new Date(now).toISOString();

  return {
    getRate(code) {
      const source = DEMO_RATE_DATA[code];
      let buyCents: bigint | null = source.buyCents;
      let sellCents: bigint | null = source.sellCents;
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
      const rate = DEMO_RATE_DATA[code];
      if (rate.buyCents === null || rate.sellCents === null) return "missing";
      return "valid";
    },
    getUpdatedAt(code) {
      return this.getRate(code).updatedAt;
    },
  };
}

export function createLiveRateProvider(
  snapshot: LiveRateSnapshot,
  forceStatus?: "valid" | "stale" | "missing",
): RateProvider {
  return {
    getRate(code) {
      const source = snapshot.rates[code];
      return {
        code,
        name: DEMO_RATE_DATA[code].name,
        buyCents: source?.buyCents ?? null,
        sellCents: source?.sellCents ?? null,
        updatedAt: source?.updatedAt ?? null,
      };
    },
    getStatus(code) {
      if (forceStatus) return forceStatus;
      const source = snapshot.rates[code];
      if (!source) return "missing";
      const ageMinutes = (Date.now() - Date.parse(source.updatedAt)) / 60_000;
      return ageMinutes > 90 ? "stale" : "valid";
    },
    getUpdatedAt(code) {
      return this.getRate(code).updatedAt;
    },
  };
}
