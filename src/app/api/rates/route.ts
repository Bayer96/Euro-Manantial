import { connection, NextResponse } from "next/server";
import {
  parseWilkinsonDivisas,
  WILKINSON_DIVISAS_URL,
} from "@/features/quote/live-rates";
import type { LiveRateSnapshot } from "@/features/quote/rates";

const CACHE_MS = 60_000;
let cachedSnapshot: LiveRateSnapshot | null = null;
let cachedAt = 0;
let inFlight: Promise<LiveRateSnapshot> | null = null;

async function getSnapshot(): Promise<LiveRateSnapshot> {
  const now = Date.now();
  if (cachedSnapshot && now - cachedAt < CACHE_MS) return cachedSnapshot;
  if (inFlight) return inFlight;

  inFlight = (async () => {
    const response = await fetch(WILKINSON_DIVISAS_URL, {
      cache: "no-store",
      headers: {
        Accept: "text/html",
        "User-Agent": "Euro-Manantial/1.0 (+https://euro-manantial.vercel.app)",
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Wilkinson respondió ${response.status}`);
    const snapshot = parseWilkinsonDivisas(await response.text());
    cachedSnapshot = snapshot;
    cachedAt = Date.now();
    return snapshot;
  })();

  try {
    return await inFlight;
  } finally {
    inFlight = null;
  }
}

export async function GET() {
  await connection();
  try {
    const snapshot = await getSnapshot();
    return NextResponse.json(
      {
        status: "ok",
        ...snapshot,
        rates: Object.fromEntries(
          Object.entries(snapshot.rates).map(([code, rate]) => [
            code,
            {
              ...rate,
              buyCents: rate.buyCents.toString(),
              sellCents: rate.sellCents.toString(),
            },
          ]),
        ),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=60",
        },
      },
    );
  } catch (error) {
    console.error("No se pudieron actualizar las tasas de Wilkinson", error);
    return NextResponse.json(
      {
        status: "error",
        source: "Wilkinsonpc",
        sourceUrl: WILKINSON_DIVISAS_URL,
        message: "No se pudo actualizar la fuente global.",
      },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
