import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ request }) => {
  const headers = { Origin: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000" };
  const login = await request.post("/api/demo/login", { headers, data: { accountId: "owner" } });
  expect(login.ok()).toBeTruthy();
  const reset = await request.post("/api/demo/action", { headers, data: { type: "reset" } });
  expect(reset.ok()).toBeTruthy();
});
test("catalog, variants, cart persistence and WA fallback", async ({ page }) => {
  await page.goto("/produk");
  await expect(page.locator(".product-card")).toHaveCount(24);
  await page.getByLabel("Urutkan").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  await page.locator(".product-card a").first().click();
  await expect(page).toHaveURL(/\/produk\/[^?]+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".desktop-nav:visible a[aria-current=page]")).toHaveText(
    "Semua produk",
  );
  const variants = page.locator(".variant-options button");
  if (await variants.count()) await variants.first().click();
  await page.getByRole("button", { name: "Tambah ke keranjang" }).click();
  await page.goto("/keranjang");
  await expect(page.locator(".cart-row")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".cart-row")).toHaveCount(1);
  await page.getByRole("button", { name: "Siapkan pesan WhatsApp" }).click();
  await expect(page.getByLabel("Pratinjau pesan WhatsApp")).toBeVisible();
  await expect(page.getByText("Nomor WA belum diisi.", { exact: false })).toBeVisible();
});
test("admin change is visible publicly and staff cannot mutate settings", async ({
  page,
  request,
}) => {
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Coba dashboard demo" }).click();
  await page.getByRole("button", { name: "Masuk demo", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Hari yang baik untuk produktif." }),
  ).toBeVisible();
  await page.goto("/admin/produk");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await page.getByLabel("Nama produk").fill("Pulpen Uji Sinkronisasi");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.goto("/produk?q=Pulpen+Uji+Sinkronisasi");
  await expect(page.locator(".product-card")).toHaveCount(1);
  const login = await request.post("/api/demo/login", {
    headers: { Origin: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000" },
    data: { accountId: "staff" },
  });
  expect(login.ok()).toBeTruthy();
  const denied = await request.post("/api/demo/action", {
    headers: { Origin: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000" },
    data: { type: "reset" },
  });
  expect(denied.status()).toBe(400);
  const pub = await request.get("/api/demo/catalog");
  expect(JSON.stringify(await pub.json())).not.toContain("rack");
});
test("invoice flow issues, pays, downloads PDF, and fulfills", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Coba dashboard demo" }).click();
  await page.getByRole("button", { name: "Masuk demo", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/pesanan");
  await page.getByRole("button", { name: "+ Pesanan baru" }).click();
  await page.getByLabel("Nama pelanggan").fill("Pelanggan Uji");
  const select = page.getByLabel("Tambahkan barang atau jasa");
  await select.selectOption({ index: 1 });
  await page.getByRole("button", { name: "Simpan draft" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page
    .getByRole("row")
    .filter({ hasText: "Pelanggan Uji" })
    .getByRole("button", { name: "Detail" })
    .click();
  await page.getByRole("button", { name: "Terbitkan tagihan" }).click();
  await expect(page.getByRole("heading", { name: "Verifikasi dana (demo)" })).toBeVisible();
  await page.getByRole("button", { name: "Catat & periksa pembayaran" }).click();
  await expect(page.getByRole("button", { name: "Tandai siap" })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Unduh PDF demo" }).click();
  expect((await download).suggestedFilename()).toMatch(/DEMO.pdf$/);
  await page.getByRole("button", { name: "Tandai siap" }).click();
  await page.getByRole("button", { name: "Sudah diambil" }).click();
  await expect(page.getByRole("dialog").getByText("Selesai", { exact: true })).toBeVisible();
});
test("responsive pages have no overflow, browser errors or serious a11y violations", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBeTruthy();
  }
  const a11y = await new AxeBuilder({ page }).analyze();
  expect(a11y.violations.filter((v) => ["critical", "serious"].includes(v.impact || ""))).toEqual(
    [],
  );
  await page.screenshot({ path: "docs/screenshots/home-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/produk");
  await page.screenshot({ path: "docs/screenshots/catalog-mobile.png", fullPage: true });
  expect(errors).toEqual([]);
});
test("uploaded images are available in production preview", async ({ request }) => {
  const { readFile } = await import("node:fs/promises");
  const r = await request.post("/api/demo/upload", {
    headers: { Origin: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000" },
    multipart: {
      image: {
        name: "test.webp",
        mimeType: "image/webp",
        buffer: await readFile("public/images/pens.webp"),
      },
    },
  });
  expect(r.ok()).toBeTruthy();
  const data = await r.json();
  expect((await request.get(data.path)).status()).toBe(200);
  expect(
    (
      await request.get("/_next/image?url=" + encodeURIComponent(data.path) + "&w=640&q=75")
    ).status(),
  ).toBe(200);
});

test("mobile admin menu hides closed links and restores keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Coba dashboard demo" }).click();
  await page.getByRole("button", { name: "Masuk demo", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const toggle = page.getByRole("button", { name: "Buka menu admin" });
  await expect(page.locator(".admin-sidebar")).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  const drawer = page.getByRole("dialog", { name: "Navigasi pengelola" });
  await expect(drawer).toBeVisible();
  await expect(page.locator("#admin-menu-toggle")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Shift+Tab");
  await expect(drawer.getByRole("button", { name: "Keluar" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("button", { name: "Tutup menu admin" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".admin-sidebar")).toBeHidden();
  await expect(toggle).toBeFocused();
  await page.screenshot({ path: "docs/screenshots/admin-mobile.png", fullPage: true });
});

test("public and admin screens remain usable at mobile and desktop widths", async ({ page }) => {
  test.setTimeout(90000);
  const publicRoutes = [
    "/",
    "/produk",
    "/produk/pulpen-gel-1",
    "/keranjang",
    "/layanan",
    "/kebutuhan-kantor-sekolah",
    "/kontak",
  ];
  const adminRoutes = [
    "/admin",
    "/admin/produk",
    "/admin/stok",
    "/admin/jasa",
    "/admin/pesanan",
    "/admin/promo",
    "/admin/akun",
    "/admin/pengaturan",
  ];
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Coba dashboard demo" }).click();
  await page.getByRole("button", { name: "Masuk demo", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [...publicRoutes, ...adminRoutes]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} at ${width}px`,
      ).toBeTruthy();
      const result = await new AxeBuilder({ page }).analyze();
      expect(
        result.violations.filter((v) => ["critical", "serious"].includes(v.impact || "")),
        `${route} at ${width}px`,
      ).toEqual([]);
    }
  }
  await page.goto("/admin");
  await page.screenshot({ path: "docs/screenshots/admin-desktop.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("storefront does not prefetch admin and cart routes before navigation", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(requests.filter((path) => path.startsWith("/admin") || path === "/keranjang")).toEqual([]);
  await page.screenshot({ path: "docs/screenshots/home-preview.png" });
  requests.length = 0;
  await page.goto("/produk");
  await page.waitForLoadState("networkidle");
  expect(requests.filter((path) => path.startsWith("/produk/"))).toEqual([]);
  await page.getByRole("link", { name: "Lihat dashboard" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("button", { name: "Coba dashboard demo" })).toBeVisible();
});
