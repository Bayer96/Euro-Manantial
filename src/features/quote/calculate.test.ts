import { describe, expect, it } from "vitest";
import { calculateQuote } from "./calculate";

describe("calculateQuote", () => {
  it("calcula compra de USD con tasa de venta", () => {
    const quote = calculateQuote("500", "USD", "buy", 345000n, "valid");
    expect(quote.delivered).toBe("1.725.000 COP");
    expect(quote.received).toBe("500 USD");
  });

  it("calcula venta de EUR con tasa de compra", () => {
    const quote = calculateQuote("100", "EUR", "sell", 365000n, "valid");
    expect(quote.delivered).toBe("100 EUR");
    expect(quote.received).toBe("365.000 COP");
  });

  it("maneja cero, negativo e inválido", () => {
    expect(calculateQuote("", "MXN", "buy", 22500n, "valid").kind).toBe("empty");
    expect(calculateQuote("0", "MXN", "buy", 22500n, "valid").kind).toBe("zero");
    expect(calculateQuote("-2", "MXN", "buy", 22500n, "valid").kind).toBe("negative");
    expect(calculateQuote("texto", "MXN", "buy", 22500n, "valid").kind).toBe("invalid");
  });

  it("oculta resultados ante tasa vencida o ausente", () => {
    expect(calculateQuote("500", "USD", "buy", null, "stale").message).toBe("Consultar tasa");
    expect(calculateQuote("500", "USD", "buy", null, "missing").message).toBe("Consultar tasa");
  });
});
