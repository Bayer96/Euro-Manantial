import { describe, expect, it } from "vitest";
import { parseFrankfurterHistory, summarizeHistory } from "./history";

describe("history", () => {
  it("normaliza, deduplica y ordena observaciones", () => {
    const points = parseFrankfurterHistory({
      rates: {
        "2026-12-22": { COP: 4200 },
        "2026-12-20": { COP: 4100 },
        "2026-12-21": { COP: 0 },
      },
    }, "USD");
    expect(points).toEqual([
      { day: "2026-12-20", copPerUnit: 4100 },
      { day: "2026-12-22", copPerUnit: 4200 },
    ]);
  });

  it("normaliza la respuesta v2 de Frankfurter", () => {
    const points = parseFrankfurterHistory([
      { date: "2026-12-22", base: "USD", quote: "COP", rate: 3472.13 },
      { date: "2026-12-21", base: "EUR", quote: "COP", rate: 4000 },
    ], "USD");
    expect(points).toEqual([{ day: "2026-12-22", copPerUnit: 3472.13 }]);
  });

  it("resume una serie validada", () => {
    const summary = summarizeHistory([
      { day: "2026-12-20", copPerUnit: 4000 },
      { day: "2026-12-22", copPerUnit: 4200 },
    ]);
    expect(summary).toMatchObject({
      high: 4200,
      low: 4000,
      average: 4100,
      observations: 2,
    });
    expect(summary?.changePct).toBeCloseTo(5);
  });

  it("devuelve estado vacío para una serie ausente", () => {
    expect(summarizeHistory([])).toBeNull();
  });
});
