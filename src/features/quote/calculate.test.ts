import { describe, expect, it } from "vitest";
import { calculateQuote } from "./calculate";
import { createDemoRateProvider } from "./rates";

describe("calculateQuote", () => {
  it("calcula compra de USD con tasa de venta", () => {
    const quote = calculateQuote("500", "USD", "buy", 343000n, "valid");
    expect(quote.delivered).toBe("1.715.000 COP");
    expect(quote.received).toBe("500 USD");
  });

  it("calcula venta de EUR con tasa de compra", () => {
    const quote = calculateQuote("100", "EUR", "sell", 366000n, "valid");
    expect(quote.delivered).toBe("100 EUR");
    expect(quote.received).toBe("366.000 COP");
  });

  it("maneja cero, negativo e inválido", () => {
    expect(calculateQuote("", "MXN", "buy", 22500n, "valid").kind).toBe("empty");
    expect(calculateQuote("0", "MXN", "buy", 22500n, "valid").kind).toBe("zero");
    expect(calculateQuote("-2", "MXN", "buy", 22500n, "valid").kind).toBe("negative");
    expect(calculateQuote("texto", "MXN", "buy", 22500n, "valid").kind).toBe("invalid");
  });

  it("acepta formato local y redondea mitad hacia arriba", () => {
    const local = calculateQuote("1.234,50", "USD", "buy", 343000n, "valid");
    expect(local.delivered).toBe("4.234.335 COP");
    expect(calculateQuote("1,25", "CLP", "buy", 380n, "valid").delivered).toBe("5 COP");
  });

  it("oculta resultados ante tasa vencida o ausente", () => {
    expect(calculateQuote("500", "USD", "buy", null, "stale").message).toBe("Consultar tasa");
    expect(calculateQuote("500", "USD", "buy", null, "missing").message).toBe("Consultar tasa");
  });

  it("distingue monto vacío de tasa vencida o ausente", () => {
    expect(calculateQuote("", "USD", "buy", null, "stale").kind).toBe("empty");
    expect(calculateQuote("", "USD", "buy", null, "missing").kind).toBe("empty");
  });

  it("usa una sola fuente para PEN y sus estados", () => {
    const provider = createDemoRateProvider();
    expect(provider.getRate("PEN").sellCents).toBe(101000n);
    expect(provider.getRate("USD").buyCents).toBe(333000n);
    expect(provider.getRate("USD").sellCents).toBe(343000n);
    expect(createDemoRateProvider("stale").getStatus("PEN")).toBe("stale");
    expect(createDemoRateProvider("missing").getStatus("PEN")).toBe("missing");
  });
});
