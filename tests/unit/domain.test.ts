import test from "node:test";
import assert from "node:assert/strict";
import {
  lineTotal,
  promotionActive,
  freeDelivery,
  deliveryDay,
  queryCatalog,
  publicProduct,
  available,
  issueInvoice,
  recordPayment,
} from "../../src/lib/domain.ts";
import { createSeed } from "../../src/server/seed.ts";

test("diskon persen dibulatkan per baris dan potongan berlebih ditolak", () => {
  assert.equal(lineTotal({ quantity: 3, price: 105, discountType: "percent", discount: 10 }), 283);
  assert.throws(() =>
    lineTotal({ quantity: 1, price: 100, discountType: "rupiah", discount: 101 }),
  );
});
test("batas minimum setelah diskon dan rute jalan", () => {
  assert.equal(freeDelivery(49999, 4, false), false);
  assert.equal(freeDelivery(50000, 4, false), true);
  assert.equal(freeDelivery(1, 4, true), true);
  assert.equal(freeDelivery(100000, 4.01, true), false);
});
test("promo inklusif awal dan eksklusif akhir", () => {
  const p = {
    id: "p",
    name: "P",
    enabled: true,
    kind: "once" as const,
    start: "2026-11-17T00:00:00Z",
    end: "2026-11-17T01:00:00Z",
    days: [],
    startTime: "",
    endTime: "",
  };
  assert.equal(promotionActive(p, new Date(p.start)), true);
  assert.equal(promotionActive(p, new Date(p.end)), false);
});
test("promo mingguan lintas tengah malam mengikuti WIT", () => {
  const p = {
    id: "p",
    name: "P",
    enabled: true,
    kind: "weekly" as const,
    start: "",
    end: "",
    days: [1],
    startTime: "22:00",
    endTime: "02:00",
  };
  assert.equal(promotionActive(p, new Date("2026-11-16T14:00:00Z")), true);
  assert.equal(promotionActive(p, new Date("2026-11-16T16:00:00Z")), true);
  assert.equal(promotionActive(p, new Date("2026-11-16T17:00:00Z")), false);
});
test("batas 15 WIT dan hari tutup", () => {
  assert.equal(deliveryDay(new Date("2026-11-17T05:59:00Z"), [1, 2, 3, 4, 5, 6], []), "2026-11-17");
  assert.equal(
    deliveryDay(new Date("2026-11-17T06:00:00Z"), [1, 2, 3, 4, 5, 6], ["2026-11-18"]),
    "2026-11-19",
  );
});
test("pagination 24, sorting stabil, dan publik tidak memuat nomor rak", () => {
  const s = createSeed();
  const a = queryCatalog(s, { page: 1, sort: "price-asc" });
  const b = queryCatalog(s, { page: 2, sort: "price-asc" });
  assert.equal(a.items.length, 24);
  assert.equal(a.total, 60);
  assert.equal(new Set([...a.items, ...b.items].map((p) => p.id)).size, 48);
  assert.equal(JSON.stringify(publicProduct(s.products[0], s.orders)).includes("rack"), false);
});
test("tagihan menahan stok satu jam dan pembayaran hanya mengurangi sekali", () => {
  const s = createSeed();
  const p = s.products[0],
    sku = p.skus[0];
  const before = sku.stock;
  const now = new Date();
  const o = {
    id: "new",
    number: "",
    customer: "Test",
    phone: "",
    status: "draft" as const,
    lines: [
      {
        skuId: sku.id,
        name: p.name,
        quantity: 1,
        price: sku.price,
        discountType: "rupiah" as const,
        discount: 0,
      },
    ],
    method: "pickup" as const,
    distance: 0,
    shipping: 0,
    address: "",
    notes: "",
    createdAt: now.toISOString(),
    expiresAt: "",
    paidAt: "",
    verifiedAt: "",
    schedule: "",
    refunds: [],
    revisions: [],
  };
  s.orders.push(o);
  issueInvoice(s, o, now);
  assert.equal(available(sku, s.orders, now), before - 1);
  assert.equal(available(sku, s.orders, new Date(now.getTime() + 3600000)), before);
  recordPayment(s, o, now, now);
  assert.equal(sku.stock, before - 1);
  assert.throws(() => recordPayment(s, o, now, now));
});
