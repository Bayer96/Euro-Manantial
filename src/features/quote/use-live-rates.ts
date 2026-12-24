"use client";

import { useEffect, useState } from "react";
import { CurrencyCode, LiveRateSnapshot } from "./rates";

interface ApiRate {
  buyCents: string;
  sellCents: string;
  updatedAt: string;
}

interface ApiResponse {
  status: "ok";
  source: "Wilkinsonpc";
  sourceUrl: string;
  fetchedAt: string;
  updatedAt: string;
  rates: Partial<Record<CurrencyCode, ApiRate>>;
}

export interface LiveRatesState {
  snapshot: LiveRateSnapshot | null;
  status: "loading" | "live" | "fallback";
  error: string | null;
}

function deserialize(response: ApiResponse): LiveRateSnapshot {
  const rates: LiveRateSnapshot["rates"] = {};
  Object.entries(response.rates).forEach(([code, rate]) => {
    if (!rate) return;
    rates[code as CurrencyCode] = {
      buyCents: BigInt(rate.buyCents),
      sellCents: BigInt(rate.sellCents),
      updatedAt: rate.updatedAt,
    };
  });
  return {
    source: response.source,
    sourceUrl: response.sourceUrl,
    fetchedAt: response.fetchedAt,
    updatedAt: response.updatedAt,
    rates,
  };
}

export function useLiveRates(): LiveRatesState {
  const [state, setState] = useState<LiveRatesState>({
    snapshot: null,
    status: "loading",
    error: null,
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch(`/api/rates?t=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`Respuesta ${response.status}`);
        const json = await response.json() as ApiResponse;
        if (json.status !== "ok") throw new Error("La fuente global no respondió correctamente");
        if (!active) return;
        setState({ snapshot: deserialize(json), status: "live", error: null });
      } catch (error) {
        if (!active) return;
        setState({
          snapshot: null,
          status: "fallback",
          error: error instanceof Error ? error.message : "No se pudo actualizar",
        });
      }
    };
    load();
    const timer = window.setInterval(load, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return state;
}
