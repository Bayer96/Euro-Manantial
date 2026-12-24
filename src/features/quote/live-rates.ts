import { CurrencyCode, LiveRateSnapshot } from "./rates";

export const WILKINSON_DIVISAS_URL = "https://www.wilkinsonpc.com.co/divisas/";

const MONTHS: Record<string, number> = {
  ene: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dic: 11,
};

const REQUIRED_CODES: CurrencyCode[] = [
  "USD",
  "EUR",
  "MXN",
  "CAD",
  "PEN",
  "AUD",
  "BRL",
  "GBP",
  "DOP",
  "CLP",
  "CHF",
  "ARS",
];

function parseCopCents(input: string): bigint {
  const normalized = input.trim().replace(/\s/g, "").replace(/,/g, "");
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) throw new Error(`Precio inválido: ${input}`);
  const [whole, fraction = ""] = normalized.split(".");
  const cents = (fraction + "00").slice(0, 2);
  return BigInt(whole) * 100n + BigInt(cents);
}

function parseSourceTimestamp(input: string, now: Date): string {
  const match = input.trim().match(/^(\d{1,2})\/([a-z]+)\.\s*(\d{1,2}):(\d{2}):(\d{2})\s*(am|pm)$/i);
  if (!match) throw new Error(`Hora de fuente inválida: ${input}`);
  const [, dayText, monthText, hourText, minuteText, secondText, meridiem] = match;
  const month = MONTHS[monthText.toLowerCase()];
  if (month === undefined) throw new Error(`Mes de fuente inválido: ${monthText}`);
  let hour = Number(hourText) % 12;
  if (meridiem.toLowerCase() === "pm") hour += 12;
  const year = now.getUTCFullYear();
  let utc = Date.UTC(year, month, Number(dayText), hour + 5, Number(minuteText), Number(secondText));
  if (utc > now.getTime() + 24 * 60 * 60 * 1000) {
    utc = Date.UTC(year - 1, month, Number(dayText), hour + 5, Number(minuteText), Number(secondText));
  }
  return new Date(utc).toISOString();
}

function parseUsdDop(input: string): number {
  const match = input.match(/USD\/DOP\s*[·-]\s*([0-9.,]+)/i);
  if (!match) throw new Error("No se encontró la referencia USD/DOP");
  const value = Number(match[1].replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) throw new Error("Referencia USD/DOP inválida");
  return value;
}

function decodeHtml(input: string): string {
  return input
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, "\"")
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function extractTableRows(html: string): string[] {
  const section = html.match(/<section[^>]*\bid=["']cotizaciones["'][^>]*>([\s\S]*?)<\/section>/i)?.[1];
  if (!section) throw new Error("No se encontró la sección de cotizaciones");
  const table = section.match(/<table[\s\S]*?>([\s\S]*?)<\/table>/i)?.[1];
  if (!table) throw new Error("No se encontró la tabla de cotizaciones");
  return table.match(/<tr[\s\S]*?<\/tr>/gi) ?? [];
}

export function parseWilkinsonDivisas(html: string, now = new Date()): LiveRateSnapshot {
  const rates: LiveRateSnapshot["rates"] = {};
  let latestTimestamp = "";

  extractTableRows(html).forEach((row) => {
    const codeText = decodeHtml(
      row.match(/<td[^>]*currency-name[\s\S]*?<small[^>]*>([\s\S]*?)<\/small>/i)?.[1] ?? "",
    ).toUpperCase();
    const code = codeText.match(/^[A-Z]{3}/)?.[0];
    if (!REQUIRED_CODES.includes(code as CurrencyCode) || code === "DOP") return;
    const priceText = decodeHtml(
      row.match(/<div[^>]*price-value[^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "",
    );
    const timeText = decodeHtml(
      row.match(/<td[^>]*text-center[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? "",
    );
    if (!priceText || !timeText) return;
    const updatedAt = parseSourceTimestamp(timeText, now);
    const cents = parseCopCents(priceText);
    rates[code as CurrencyCode] = { buyCents: cents, sellCents: cents, updatedAt };
    if (!latestTimestamp || updatedAt > latestTimestamp) latestTimestamp = updatedAt;
  });

  const usd = rates.USD;
  if (!usd) throw new Error("No se encontró el dólar SPOT");
  const usdDop = parseUsdDop(decodeHtml(html));
  const dopCents = BigInt(Math.round((Number(usd.buyCents) / 100 / usdDop) * 100));
  rates.DOP = { buyCents: dopCents, sellCents: dopCents, updatedAt: usd.updatedAt };

  const missing = REQUIRED_CODES.filter((code) => !rates[code]);
  if (missing.length) throw new Error(`Faltan divisas de Wilkinson: ${missing.join(", ")}`);

  const fetchedAt = now.toISOString();
  return {
    source: "Wilkinsonpc",
    sourceUrl: WILKINSON_DIVISAS_URL,
    fetchedAt,
    updatedAt: latestTimestamp || fetchedAt,
    rates,
  };
}
