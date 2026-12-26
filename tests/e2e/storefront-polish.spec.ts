import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const headers = { Origin: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000" };
test.beforeEach(async ({ page }) => {
  await page.request.post("/api/demo/login", { headers, data: { accountId: "owner" } });
  await page.request.post("/api/demo/action", { headers, data: { type: "reset" } });
});
test("mobile filters float, stay open for selections, and dismiss with Escape/outside click", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/produk");
  await expect(page.getByLabel(/^Kategori/)).not.toBeVisible();
  await expect(page.getByRole("textbox", { name: "Cari produk", exact: true })).toBeVisible();
  const trigger = page.getByRole("button", { name: /Filter & urutkan/ });
  await trigger.click();
  await page.getByLabel(/^Kategori/).selectOption("Buku & kertas");
  await expect(page).toHaveURL(/category=Buku/);
  await expect(page.getByLabel(/^Kategori/)).toBeVisible();
  await page.getByLabel("Ketersediaan").selectOption("empty");
  await page.getByLabel("Urutkan").selectOption("price-desc");
  await expect(page).toHaveURL(/sort=price-desc/);
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(trigger).toContainText("3");
  await expect(page.getByLabel("Urutkan")).toBeVisible();
  const a = await new AxeBuilder({ page }).analyze();
  expect(a.violations.filter((x) => ["critical", "serious"].includes(x.impact || ""))).toEqual([]);
  await page.screenshot({ path: "docs/screenshots/filter-dropdown-mobile.png" });
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByLabel(/^Kategori/)).not.toBeVisible();
  await trigger.click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(page.getByLabel(/^Kategori/)).not.toBeVisible();
  await trigger.click();
  await page.mouse.move(365, 820);
  await page.mouse.wheel(0, 1200);
  await expect(page.getByLabel(/^Kategori/)).not.toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page).toHaveURL(/\/produk$/);
});
test("hamburger opens centered fullscreen glass navigation and restores scrolling/focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/produk");
  await page.evaluate(() => window.scrollTo(0, 400));
  const y = await page.evaluate(() => scrollY);
  const trigger = page.getByRole("button", { name: "Buka navigasi" });
  const toggleBox = await trigger.boundingBox();
  await page.mouse.click(toggleBox!.x + toggleBox!.width / 2, toggleBox!.y + toggleBox!.height / 2);
  const dialog = page.getByRole("dialog", { name: "Navigasi toko" });
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box?.x).toBe(0);
  expect(box?.y).toBe(0);
  expect(box?.width).toBe(375);
  expect(box?.height).toBe(820);
  const nav = await dialog.getByRole("navigation").boundingBox();
  expect(Math.abs(nav!.y + nav!.height / 2 - 410)).toBeLessThan(3);
  await page.mouse.wheel(0, 800);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await expect(dialog.getByRole("button", { name: "Tutup navigasi" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("link").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Tutup navigasi" })).toBeFocused();
  const a = await new AxeBuilder({ page }).analyze();
  expect(a.violations.filter((x) => ["critical", "serious"].includes(x.impact || ""))).toEqual([]);
  await page.screenshot({ path: "docs/screenshots/navigation-fullscreen-mobile.png" });
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("link", { name: "Print & fotocopy" }).click();
  await expect(page).toHaveURL(/\/layanan$/);
  await expect(dialog).not.toBeVisible();
  await trigger.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(dialog).not.toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe("hidden");
});
test("sold-out cards are visually distinct but still open details", async ({ page }) => {
  await page.goto("/produk?availability=empty");
  const card = page.locator(".product-card").first();
  await expect(card.getByText("Stok habis", { exact: true })).toHaveCount(2);
  await expect(card.locator(".stock-badge")).toBeVisible();
  const photo = await card.locator(".product-image").boundingBox();
  const badge = await card.locator(".stock-badge").boundingBox();
  expect(Math.abs(badge!.y + badge!.height / 2 - (photo!.y + photo!.height / 2))).toBeLessThan(3);
  await page.screenshot({ path: "docs/screenshots/catalog-sold-out.png" });
  await card.locator("a").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tambah ke keranjang" })).toBeDisabled();
});
test("search is wider on desktop, promo columns fit laptop and responsive widths", async ({
  page,
}) => {
  for (const width of [320, 375, 768, 1024, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/produk");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
    if (width >= 1024) {
      const search = await page.locator(".catalog-search input:visible").boundingBox();
      const filter = await page.getByRole("combobox", { name: /Kategori/ }).boundingBox();
      expect(search!.width / filter!.width).toBeGreaterThan(1.8);
      const info = await page.locator(".promo-info:visible").boundingBox();
      const clock = await page.locator(".countdown:visible").boundingBox();
      const terms = await page.locator(".promo-content:visible > a").boundingBox();
      expect(info!.x + info!.width).toBeLessThan(clock!.x);
      expect(clock!.x + clock!.width).toBeLessThan(terms!.x);
    }
    if (width >= 1280)
      await expect(page.locator(".desktop-nav:visible a[aria-current]")).toHaveCSS(
        "text-decoration-line",
        "none",
      );
  }
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.screenshot({ path: "docs/screenshots/catalog-laptop.png" });
  await page.setViewportSize({ width: 720, height: 450 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await expect(page.getByRole("textbox", { name: "Cari produk", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 667, height: 320 });
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await expect(
    page.getByRole("dialog", { name: "Navigasi toko" }).getByRole("link").last(),
  ).toBeVisible();
});

test("promo layout handles absent, upcoming and three-digit-hour countdowns", async ({ page }) => {
  const send = async (data: unknown) => {
    const r = await page.request.post("/api/demo/action", { headers, data });
    expect(r.ok()).toBeTruthy();
  };
  const s = (await (await page.request.get("/api/demo/admin")).json()).state;
  for (const p of s.promos) await send({ type: "promo", data: { ...p, enabled: false } });
  await page.goto("/");
  await expect(page.locator(".countdown:visible")).toHaveCount(0);
  await expect(
    page.getByText("Gratis ongkir untuk belanja mulai Rp50.000", { exact: true }),
  ).toBeVisible();
  const now = Date.now();
  await send({
    type: "promo",
    data: {
      id: "long-countdown",
      name: "Jadwal panjang",
      enabled: true,
      kind: "once",
      start: new Date(now + 120 * 3600000).toISOString(),
      end: new Date(now + 121 * 3600000).toISOString(),
      days: [],
      startTime: "",
      endTime: "",
    },
  });
  await page.reload();
  await expect(page.locator(".countdown:visible > span")).toHaveText("Promo berikutnya");
  await expect(page.locator(".countdown:visible > b")).toHaveText(/\d{3} : \d{2} : \d{2}/);
  for (const width of [320, 375, 1024, 1366]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
  }
  const before = await page.locator(".countdown:visible > b").boundingBox();
  await page.waitForTimeout(1100);
  expect(await page.locator(".countdown:visible > b").boundingBox()).toEqual(before);
});
test("a product with some stock remaining is not marked sold out", async ({ page }) => {
  const state = (await (await page.request.get("/api/demo/admin")).json()).state;
  const product = state.products[0];
  product.skus[0].stock = 0;
  const r = await page.request.post("/api/demo/action", {
    headers,
    data: { type: "product", data: { ...product, expectedVersion: state.version } },
  });
  expect(r.ok()).toBeTruthy();
  await page.goto("/produk?q=Pulpen+gel");
  const card = page.locator(".product-card").first();
  await expect(card.locator(".stock-badge")).toHaveCount(0);
  await expect(card.locator(".stock")).toContainText("40 tersedia");
});
