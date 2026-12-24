import { describe, expect, it } from "vitest";
import { parseWilkinsonDivisas } from "./live-rates";

const rows = [
  ["USD", "3,445.91"],
  ["EUR", "3,667.34"],
  ["MXN", "169.97"],
  ["CAD", "2,375.59"],
  ["PEN", "986.53"],
  ["AUD", "2,214.67"],
  ["BRL", "603.6"],
  ["GBP", "4,376.90"],
  ["CLP", "3.383"],
  ["CHF", "3,940.93"],
  ["ARS", "2.109"],
];

function html() {
  const tableRows = rows.map(([code, price]) => `
    <tr>
      <td class="currency-name"><small>${code}</small></td>
      <td><div class="price-value">${price}</div></td>
      <td class="text-center">18/dic. 12:59:52 pm</td>
    </tr>
  `).join("");
  return `<section id="cotizaciones"><table><tbody>${tableRows}</tbody></table></section><div>USD/DOP · 60.9</div>`;
}

describe("parseWilkinsonDivisas", () => {
  it("convierte el precio COP a centavos y deriva DOP", () => {
    const snapshot = parseWilkinsonDivisas(html(), new Date("2026-12-19T12:00:00Z"));
    expect(snapshot.rates.USD?.buyCents).toBe(344591n);
    expect(snapshot.rates.EUR?.sellCents).toBe(366734n);
    expect(snapshot.rates.CLP?.buyCents).toBe(338n);
    expect(snapshot.rates.DOP?.buyCents).toBe(5658n);
    expect(snapshot.updatedAt).toBe("2026-12-18T17:59:52.000Z");
  });

  it("rechaza una tabla incompleta", () => {
    expect(() => parseWilkinsonDivisas("<section id=\"cotizaciones\"></section>", new Date("2026-12-19T12:00:00Z")))
      .toThrow("No se encontró la sección");
  });
});
