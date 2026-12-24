import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("muestra referencia Wilkinson sin presentarla como tasa propia", async ({ page }) => {
  await expect(page.getByText("Referencia de mercado · Wilkinsonpc").first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Referencia de mercado · comprobación cada minuto" })).toHaveAttribute(
    "href",
    "https://www.wilkinsonpc.com.co/divisas/",
  );
  await expect(page.getByText("Conversión estimada", { exact: true }).first()).toBeVisible();
});

test("selector ofrece las doce monedas", async ({ page }) => {
  const options = await page.getByLabel("Moneda", { exact: true }).locator("option").allTextContents();
  expect(options).toHaveLength(12);
  expect(options).toContain("EUR · Euro");
  expect(options).toContain("PEN · Sol peruano");
});

test("muestra las doce monedas en la mesa", async ({ page }) => {
  const codes = ["USD", "EUR", "MXN", "CAD", "PEN", "AUD", "BRL", "GBP", "DOP", "CLP", "CHF", "ARS"];
  for (const code of codes) {
    await expect(page.locator(".rates-row").filter({ hasText: code }).first()).toBeVisible();
  }
});

test("usa Medellín como escena principal sin carrusel del hero", async ({ page }) => {
  await expect(page.locator(".hero-media img")).toBeVisible();
  await expect(page.locator(".hero-media-controls")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cambio de divisas en Medellín");
});

test("cotiza compra y venta y conserva el monto", async ({ page }) => {
  const amount = page.getByLabel("Monto en moneda extranjera");
  await page.getByText("Simular estado de tasa (QA)").click();
  await page.getByRole("button", { name: "Tasa vigente" }).click();
  await amount.fill("100");
  await expect(page.locator("[data-receives]").locator("strong")).toHaveText("100 USD");
  await expect(page.locator(".quote-results").first().locator("strong").first()).not.toHaveText("—");

  await page.getByRole("button", { name: "Quiero vender" }).click();
  await expect(page.locator("[data-receives]").locator("strong")).not.toHaveText("—");
  await expect(amount).toHaveValue("100");
});

test("distingue monto vacío de tasa vencida y ausente en QA", async ({ page }) => {
  const amount = page.getByLabel("Monto en moneda extranjera");
  await amount.fill("100");
  await page.getByText("Simular estado de tasa (QA)").click();
  await page.getByRole("button", { name: "Tasa vencida" }).click();
  await expect(page.locator("#quote-message")).toHaveText("Consultar tasa");
  await amount.fill("");
  await expect(page.locator("#quote-message")).toHaveText("Ingresa un monto para calcular");
  await expect(page.locator("[data-rate-status]")).toHaveAttribute("data-rate-status", "stale");

  await amount.fill("100");
  await page.getByRole("button", { name: "Tasa ausente" }).click();
  await expect(page.locator("#quote-message")).toHaveText("Consultar tasa");
});

test("tabla, Destinos y cotizador comparten la moneda", async ({ page }) => {
  const destinationTabs = page.getByRole("tablist", { name: "Seleccionar destino" });
  await page.getByLabel("Elegir Euro").click();
  await expect(page.getByLabel("Moneda", { exact: true })).toHaveValue("EUR");
  await expect(destinationTabs.getByRole("tab", { name: "Mostrar España" })).toHaveAttribute("aria-selected", "true");

  await destinationTabs.getByRole("tab", { name: "Mostrar España" }).click();
  await page.getByRole("button", { name: "Cotizar EUR" }).click();
  await expect(page.getByLabel("Moneda", { exact: true })).toHaveValue("EUR");
  await expect(page.getByLabel("Monto en moneda extranjera")).toBeFocused();
});

test("el mapa sincroniza España con el histórico EUR/COP", async ({ page }) => {
  await page.getByRole("button", { name: "EUR · España" }).click();
  await expect(page.getByRole("heading", { name: "EUR / COP" })).toBeVisible();
  await expect(page.locator(".history-chart")).toBeVisible({ timeout: 15_000 });
});

test("PEN desde Perú conserva el sentido y permite teclado", async ({ page }) => {
  const destinationTabs = page.getByRole("tablist", { name: "Seleccionar destino" });
  await expect(page.locator(".embla")).toHaveAttribute("data-ready", "true");
  const peruTab = destinationTabs.getByRole("tab", { name: "Mostrar Perú" });
  await peruTab.click();
  await page.getByRole("button", { name: "Cotizar PEN" }).click();
  await expect(page.getByLabel("Moneda", { exact: true })).toHaveValue("PEN");
  await expect(page.getByRole("button", { name: "Quiero comprar" })).toHaveAttribute("aria-pressed", "true");

  await destinationTabs.getByRole("tab", { name: "Mostrar España" }).focus();
  await destinationTabs.getByRole("tab", { name: "Mostrar España" }).press("ArrowRight");
  await expect(destinationTabs.getByRole("tab", { name: "Mostrar México" })).toHaveAttribute("aria-selected", "true");
});

test("Ayuda abre, cierra por teclado y solo abre WhatsApp al elegirlo", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Ayuda" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "¿Qué necesitas confirmar?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Ubicación" }).click();
  await expect(dialog.getByText(/Unicentro Medellín, Diagonal 66B/)).toBeVisible();
  await dialog.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  const whatsapp = page.getByRole("link", { name: "Hablar con un asesor por WhatsApp" });
  await expect(whatsapp).toHaveAttribute("href", /wa\.me\/573233138253/);
  const href = await whatsapp.getAttribute("href");
  expect(decodeURIComponent(href ?? "")).not.toContain("USD");
});

test("el enlace genérico de ubicación no precarga USD", async ({ page }) => {
  const link = page.locator(".location-actions").getByRole("link", { name: "Consultar disponibilidad" });
  const href = await link.getAttribute("href");
  expect(decodeURIComponent(href ?? "")).not.toContain("USD");
});

test("móvil permite arrastre y no desborda a 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const embla = page.locator(".embla");
  await embla.scrollIntoViewIfNeeded();
  const box = await embla.boundingBox();
  if (!box) throw new Error("No se encontró el carrusel");
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole("tablist", { name: "Seleccionar destino" }).getByRole("tab", { name: "Mostrar España" })).toHaveAttribute("aria-selected", "true");

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.innerWidth);
});

test("no muestra la escena móvil retirada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".ribbon-scene")).toHaveCount(0);
});
