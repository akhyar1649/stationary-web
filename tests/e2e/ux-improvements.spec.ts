import { test, expect } from "@playwright/test";
const headers = { Origin: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000" };
test.beforeEach(async ({ page }) => {
  await page.request.post("/api/demo/login", { headers, data: { accountId: "owner" } });
  await page.request.post("/api/demo/action", { headers, data: { type: "reset" } });
});
test("one row sticky navigation, active section, search and icon cart", async ({ page }) => {
  await page.goto("/produk");
  await expect(page.locator(".desktop-nav:visible a[aria-current='page']")).toHaveText(
    "Semua produk",
  );
  await expect(page.locator(".cart-link:visible")).toHaveText("0");
  for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page
        .locator(".header-main:visible")
        .evaluate((el) => el.getBoundingClientRect().height),
    ).toBeLessThan(100);
    await page.getByRole("button", { name: "Buka pencarian" }).click();
    await expect(page.getByRole("searchbox", { name: "Cari alat tulis" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Buka pencarian" })).toBeFocused();
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect
      .poll(() =>
        page
          .locator(".site-header:visible")
          .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(0);
    expect(
      await page.locator(".promo-bar:visible").evaluate((el) => el.getBoundingClientRect().top),
    ).toBeGreaterThan(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.getByRole("button", { name: "Buka pencarian" }).click();
  await page.getByRole("searchbox", { name: "Cari alat tulis" }).fill("Pulpen");
  await page.getByRole("searchbox", { name: "Cari alat tulis" }).press("Enter");
  await expect(page).toHaveURL(/q=Pulpen/);
  await expect(page.getByRole("searchbox", { name: "Cari alat tulis" })).not.toBeVisible();
});
test("automatic filters reset pagination, preserve history and show variant names", async ({
  page,
}) => {
  await page.goto("/produk?page=2");
  await page.getByLabel(/^Kategori/).selectOption("Alat tulis");
  await expect(page).toHaveURL(/category=Alat/);
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByRole("button", { name: "Terapkan" })).toHaveCount(0);
  await expect(page.locator(".product-card")).toHaveCount(10);
  await expect(page.locator(".product-variants").first()).toContainText("Hitam");
  await expect(page.locator(".product-variants").first()).toContainText("+1 lainnya");
  await page.getByLabel("Urutkan").selectOption("price-desc");
  await expect(page).toHaveURL(/sort=price-desc/);
  await page.goBack();
  await expect(page.getByLabel("Urutkan")).toHaveValue("");
  await page.getByRole("textbox", { name: "Cari produk", exact: true }).fill("Pulpen");
  await expect(page).toHaveURL(/q=Pulpen/);
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Cari produk", exact: true })).toHaveValue(
    "Pulpen",
  );
});
test("product save floats confirmation, new rows come first, rack filter combines search", async ({
  page,
}) => {
  await page.goto("/admin/produk");
  await page.getByRole("button", { name: "+ Tambah produk" }).click();
  await page.getByLabel("Nama produk", { exact: true }).fill("Produk Baru Pengujian");
  await page.getByLabel("Nomor rak", { exact: true }).fill("aa-02");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("status")).toContainText("Produk berhasil ditambahkan");
  await expect(page.locator("tbody tr").first()).toContainText("Produk Baru Pengujian");
  await expect(page.locator(".toast")).toHaveCSS("position", "fixed");
  await page.reload();
  await expect(page.locator("tbody tr").first()).toContainText("Produk Baru Pengujian");
  await page.goto("/admin/stok");
  await page.getByLabel("Huruf rak").selectOption("AA");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByLabel("Cari inventaris").fill("tidak-ada");
  await expect(page.getByText("Tidak ada barang yang sesuai")).toBeVisible();
});
test("failed product save retains input; successful save with refresh failure is not retried", async ({
  page,
}) => {
  await page.goto("/admin/produk");
  await page.getByRole("button", { name: "+ Tambah produk" }).click();
  await page.getByLabel("Nama produk", { exact: true }).fill("Tetap Ada");
  await page.route("**/api/demo/action", (route) =>
    route.fulfill({ status: 400, json: { error: "Penyimpanan ditolak untuk pengujian" } }),
  );
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Penyimpanan ditolak");
  await expect(page.getByLabel("Nama produk", { exact: true })).toHaveValue("Tetap Ada");
  await page.unroute("**/api/demo/action");
  await page.route("**/api/demo/admin", (route) =>
    route.fulfill({ status: 500, json: { error: "Muat ulang gagal" } }),
  );
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("status")).toContainText("berhasil ditambahkan");
  await expect(page.locator(".notice[role=alert]")).toContainText("tersimpan");
});
test("login has credentials with explicit separate demo; unauthenticated routes redirect", async ({
  page,
  context,
}) => {
  await context.clearCookies();
  await page.goto("/admin/stok");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Kata sandi", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Masuk", exact: true })).toBeDisabled();
  await expect(page.getByLabel("Akun demo")).not.toBeVisible();
  await page.getByRole("button", { name: "Coba dashboard demo" }).click();
  await page.getByRole("button", { name: "Masuk demo", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.route("**/api/demo/admin", (route) =>
    route.fulfill({ status: 401, json: { error: "Sesi berakhir" } }),
  );
  await page.evaluate(() => window.dispatchEvent(new Event("demo-change")));
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.locator(".admin-workspace")).toHaveCount(0);
});

test("rapid filter changes preserve latest combination and back cancels unfinished search", async ({
  page,
}) => {
  await page.goto("/produk");
  await page.getByLabel("Urutkan").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  await page.getByLabel("Urutkan").selectOption("price-desc");
  await expect(page).toHaveURL(/sort=price-desc/);
  await page.getByRole("textbox", { name: "Cari produk", exact: true }).fill("Belum selesai");
  await page.goBack();
  await expect(page).toHaveURL(/sort=price-asc/);
  await page.waitForTimeout(600);
  await expect(page).not.toHaveURL(/q=/);
  await expect(page.getByRole("textbox", { name: "Cari produk", exact: true })).toHaveValue("");
  await page.getByRole("textbox", { name: "Cari produk", exact: true }).fill("Pulpen");
  await page.getByLabel(/^Kategori/).selectOption("Alat tulis");
  await page.getByLabel("Urutkan").selectOption("name");
  await expect(page).toHaveURL(/sort=name/);
  await expect(page).toHaveURL(/q=Pulpen/);
  await expect(page).toHaveURL(/category=Alat/);
  await expect(page.locator(".product-card")).toHaveCount(2);
});

test("photo upload with expired session clears dashboard and redirects", async ({
  page,
  context,
}) => {
  await page.goto("/admin/produk");
  await page.getByRole("button", { name: "+ Tambah produk" }).click();
  await context.clearCookies();
  await page.getByLabel("Unggah foto (maks. 8 MB)").setInputFiles("public/images/pens.webp");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.locator(".admin-workspace")).toHaveCount(0);
});

test("a delayed old dashboard read cannot hide a confirmed new product", async ({ page }) => {
  await page.goto("/admin/produk");
  await expect(page.getByRole("button", { name: "+ Tambah produk" })).toBeVisible();
  const old = await (await page.request.get("/api/demo/admin")).json();
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let held = false;
  await page.route("**/api/demo/admin", async (route) => {
    if (!held) {
      held = true;
      await gate;
      await route.fulfill({ json: old });
    } else await route.continue();
  });
  await page.evaluate(() => window.dispatchEvent(new Event("demo-change")));
  await expect.poll(() => held).toBeTruthy();
  await page.getByRole("button", { name: "+ Tambah produk" }).click();
  await page.getByLabel("Nama produk", { exact: true }).fill("Tetap Terbaru");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.locator("tbody tr").first()).toContainText("Tetap Terbaru");
  release();
  await page.waitForTimeout(500);
  await expect(page.locator("tbody tr").first()).toContainText("Tetap Terbaru");
});
