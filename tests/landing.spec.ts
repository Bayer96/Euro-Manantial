import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("carga tasas globales de Wilkinson y muestra la fuente", async ({ page }) => {
  await expect(page.getByText("Tasas globales · Wilkinsonpc").first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Fuente global · actualización cada minuto" })).toHaveAttribute(
    "href",
    "https://www.wilkinsonpc.com.co/divisas/",
  );
});

test("porta escenas de Medellín y destinos", async ({ page }) => {
  const sceneTabs = page.getByRole("tablist", { name: "Seleccionar escena" });
  await expect(sceneTabs.getByRole("tab", { name: "Mostrar Medellín" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Escena siguiente" }).click();
  await expect(sceneTabs.getByRole("tab", { name: "Mostrar Estados Unidos" })).toHaveAttribute("aria-selected", "true");
});

test("cotiza compra y venta y conserva el monto", async ({ page }) => {
  const amount = page.getByLabel("Monto en moneda extranjera");
  await amount.fill("100");
  await expect(page.locator("[data-receives]").locator("strong")).toHaveText("100 USD");
  await expect(page.locator(".quote-results").first().locator("strong").first()).toHaveText("343.000 COP");

  await page.getByRole("button", { name: "Quiero vender" }).click();
  await expect(page.locator("[data-receives]").locator("strong")).toHaveText("333.000 COP");
  await expect(amount).toHaveValue("100");
});

test("simula tasa vencida y ausente", async ({ page }) => {
  await page.getByText("Simular estado de tasa").click();
  await page.getByRole("button", { name: "Tasa vencida" }).click();
  await expect(page.locator("#quote-message")).toHaveText("Consultar tasa");
  await page.getByRole("button", { name: "Tasa ausente" }).click();
  await expect(page.locator("#quote-message")).toHaveText("Consultar tasa");
});

test("tabla, carrusel y cotizador comparten la moneda", async ({ page }) => {
  const destinationTabs = page.getByRole("tablist", { name: "Seleccionar destino" });
  await page.getByLabel("Elegir Euro").click();
  await expect(page.getByLabel("Moneda", { exact: true })).toHaveValue("EUR");
  await expect(destinationTabs.getByRole("tab", { name: "Mostrar España" })).toHaveAttribute("aria-selected", "true");

  await destinationTabs.getByRole("tab", { name: "Mostrar España" }).click();
  await page.getByRole("button", { name: "Cotizar EUR" }).click();
  await expect(page.getByLabel("Moneda", { exact: true })).toHaveValue("EUR");
  await expect(page.getByLabel("Monto en moneda extranjera")).toBeFocused();
});

test("PEN desde Perú y navegación por teclado", async ({ page }) => {
  const destinationTabs = page.getByRole("tablist", { name: "Seleccionar destino" });
  const peruTab = destinationTabs.getByRole("tab", { name: "Mostrar Perú" });
  await peruTab.click();
  await page.getByRole("button", { name: "Cotizar PEN" }).click();
  await expect(page.getByLabel("Moneda", { exact: true })).toHaveValue("PEN");

  await destinationTabs.getByRole("tab", { name: "Mostrar España" }).focus();
  await destinationTabs.getByRole("tab", { name: "Mostrar España" }).press("ArrowRight");
  await expect(destinationTabs.getByRole("tab", { name: "Mostrar México" })).toHaveAttribute("aria-selected", "true");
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

test("movimiento reducido usa la escena estática", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-media-controls")).toBeVisible();
  await expect(page.locator(".hero-media-slide img").first()).toHaveCSS("transition-duration", "0s");
});
