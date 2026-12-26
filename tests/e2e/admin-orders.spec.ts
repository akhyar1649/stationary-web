import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { DemoState } from "../../src/lib/types";

test.beforeEach(async ({ page, baseURL }) => {
  const headers = { Origin: baseURL! };
  const login = await page.request.post("/api/demo/login", { headers, data: { accountId: "owner" } });
  expect(login.ok()).toBeTruthy();
  const reset = await page.request.post("/api/demo/action", { headers, data: { type: "reset" } });
  expect(reset.ok()).toBeTruthy();
});

test("draft totals match the saved order and refunds can return multiple SKUs", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/admin/pesanan");
  await page.getByRole("button", { name: "+ Pesanan baru" }).click();
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Tutup dialog" });
  const header = dialog.getByRole("heading", { name: "Pesanan baru" });
  const headerBefore = await header.boundingBox();
  await dialog.getByLabel("Nama pelanggan").fill("Uji retur dua varian");
  const picker = dialog.getByLabel("Tambahkan barang atau jasa");
  await picker.selectOption("p001-s0");
  await picker.selectOption("p001-s1");
  await picker.selectOption("sv1");
  const total = dialog.getByRole("status", { name: "Total tagihan" });
  const items = dialog.getByRole("region", { name: "Daftar barang dan jasa dalam draft" });
  await expect(items.getByLabel("Uraian baris 1")).toHaveValue("Pulpen gel · Hitam");
  await items.getByLabel("Jumlah baris 1", { exact: true }).fill("3");
  await items.getByLabel("Jenis diskon baris 1").selectOption("percent");
  await items.getByLabel("Diskon per baris baris 1").fill("101");
  await expect(items.getByText("Diskon melebihi nilai baris.")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Simpan draft" })).toBeDisabled();
  await items.getByLabel("Diskon per baris baris 1").fill("20");
  await items.getByLabel("Jumlah baris 2", { exact: true }).fill("2");
  await items.getByLabel("Diskon per baris baris 2").fill("500");
  await expect(total).toHaveText(/13\.000/);
  await items.getByRole("button", { name: "Hapus baris 3: Print hitam putih" }).click();
  await expect(total).toHaveText(/12\.500/);
  await picker.selectOption("sv1");
  for (let count = 0; count < 21; count++) await picker.selectOption("custom");
  await expect(items.getByRole("row")).toHaveCount(25);
  await expect
    .poll(() => items.evaluate((element) => element.scrollTop > 0))
    .toBe(true);
  const metrics = await items.evaluate((element) => ({
    scrollWidth: element.scrollWidth,
    visibleWidth: element.clientWidth,
    bodyWidth: element.closest(".modal-body")!.clientWidth,
    bodyScrollWidth: element.closest(".modal-body")!.scrollWidth,
  }));
  expect(metrics.scrollWidth).toBeGreaterThan(metrics.visibleWidth);
  expect(metrics.bodyScrollWidth).toBe(metrics.bodyWidth);
  await dialog.getByLabel("Metode pemenuhan").selectOption("gosend");
  await dialog.getByLabel("Ongkir yang disepakati (Rp)").fill("2000");
  await dialog.getByLabel("Alamat pengiriman").fill("Alamat uji");
  await expect(total).toHaveText(/15\.000/);
  expect(await header.boundingBox()).toEqual(headerBefore);
  expect((await close.boundingBox())!.y).toBeGreaterThanOrEqual(0);
  const audit = await new AxeBuilder({ page }).include(".admin-modal").analyze();
  expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await dialog.getByRole("button", { name: "Simpan draft" }).click();
  await expect(dialog).not.toBeVisible();

  const saved = page.getByRole("row").filter({ hasText: "Uji retur dua varian" });
  await expect(saved).toContainText(/15\.000/);
  await saved.getByRole("button", { name: "Detail" }).click();
  await dialog.getByRole("button", { name: "Terbitkan tagihan" }).click();
  await expect(dialog.getByText("Verifikasi dana (demo)", { exact: true })).toBeVisible();

  async function pdf(label: string) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dialog.getByRole("button", { name: "Unduh PDF demo" }).click(),
    ]);
    await download.saveAs(testInfo.outputPath(`${label}.pdf`));
  }

  await pdf("belum-lunas");
  await dialog.getByRole("button", { name: "Catat & periksa pembayaran" }).click();
  await expect(dialog.getByRole("button", { name: "Tandai siap" })).toBeVisible();
  await pdf("lunas");
  await dialog.getByText("Refund / retur manual (pemilik)", { exact: true }).click();
  const nominal = dialog.getByLabel("Nominal refund (Rp)");
  await expect(nominal).toHaveAttribute("max", "15000");
  await nominal.fill("15001");
  expect(await nominal.evaluate((element: HTMLInputElement) => element.validity.rangeOverflow)).toBe(true);
  await nominal.fill("15000");
  expect(await nominal.evaluate((element: HTMLInputElement) => element.validity.valid)).toBe(true);
  await nominal.fill("5000");
  await dialog.getByLabel("Alasan sesuai kesepakatan WA").fill("Uji pengembalian");
  const quantities = dialog.getByRole("spinbutton", { name: /Jumlah kembali layak jual/ });
  await expect(quantities).toHaveCount(2);
  await expect(quantities.nth(0)).toHaveAttribute("max", "3");
  await expect(quantities.nth(1)).toHaveAttribute("max", "2");
  await quantities.nth(0).fill("1");
  await quantities.nth(1).fill("1");
  await dialog.getByRole("button", { name: "Catat refund manual" }).click();
  await expect(nominal).toHaveAttribute("max", "10000");
  await expect(quantities.nth(0)).toHaveAttribute("max", "2");
  await expect(quantities.nth(1)).toHaveAttribute("max", "1");
  const { state } = await (await page.request.get("/api/demo/admin")).json() as { state: DemoState };
  expect(state.products[0].skus.slice(0, 2).map((sku) => sku.stock)).toEqual([18, 19]);
  await pdf("refund-sebagian");
  await nominal.fill("10000");
  await dialog.getByLabel("Alasan sesuai kesepakatan WA").fill("Sisa refund");
  await dialog.getByRole("button", { name: "Catat refund manual" }).click();
  await expect(dialog.getByText("Seluruh dana yang tercatat sudah direfund.")).toBeVisible();
  await pdf("refund-penuh");
  await close.click();
  await expect(dialog).not.toBeVisible();
});

test("a legacy paid example without recorded funds explains why refund is unavailable", async ({ page }) => {
  await page.goto("/admin/pesanan");
  await page.getByRole("row").filter({ hasText: "Ruang Belajar" }).getByRole("button", { name: "Detail" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Refund / retur manual (pemilik)", { exact: true }).click();
  await expect(dialog.getByText("Tidak ada pembayaran tercatat untuk pesanan ini.", { exact: false })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Catat refund manual" })).toHaveCount(0);
});
