import { NextRequest, NextResponse } from "next/server";
import { parseFrankfurterHistory } from "@/features/quote/history";

const SUPPORTED = new Set(["USD", "EUR", "MXN"]);
const RANGES: Record<string, number> = {
  "7D": 7,
  "30D": 30,
  "90D": 90,
  "1Y": 365,
};

function dateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function GET(request: NextRequest) {
  const currency = request.nextUrl.searchParams.get("currency") ?? "USD";
  const range = request.nextUrl.searchParams.get("range") ?? "30D";
  const days = RANGES[range];
  if (!SUPPORTED.has(currency) || !days) {
    return NextResponse.json({ status: "error", message: "Par o rango no permitido." }, { status: 400 });
  }

  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - days);
  const url = `https://api.frankfurter.dev/v2/rates?base=${currency}&quotes=COP&from=${dateString(from)}&to=${dateString(to)}`;

  try {
    const response = await fetch(url, {
      cache: "force-cache",
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new Error(`Frankfurter respondió ${response.status}`);
    const points = parseFrankfurterHistory(await response.json(), currency);
    if (!points.length) throw new Error("Frankfurter no devolvió observaciones válidas");
    return NextResponse.json({
      status: "ok",
      source: "Frankfurter",
      sourceUrl: "https://frankfurter.dev/",
      currency,
      range,
      points,
    }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" },
    });
  } catch (error) {
    console.error("No se pudo consultar el histórico", error);
    return NextResponse.json({
      status: "error",
      source: "Frankfurter",
      message: "No hay cobertura histórica disponible.",
    }, {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
