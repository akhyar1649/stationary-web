import test from "node:test";
import assert from "node:assert/strict";
import { createSeed } from "../../src/server/seed.ts";
import { execute } from "../../src/server/actions.ts";
import { issueInvoice, recordPayment, promotionActive } from "../../src/lib/domain.ts";
function fixture() {
  const now = new Date();
  const s = createSeed(now),
    o = s.orders[0];
  issueInvoice(s, o, now);
  return { s, o, now };
}
test("stale product form cannot restore stock changed by a sale", () => {
  const { s, o, now } = fixture();
  const p = structuredClone(s.products[0]);
  const version = s.version;
  recordPayment(s, o, now, now);
  s.version++;
  assert.throws(() =>
    execute(s, { type: "product", data: { ...p, expectedVersion: version } }, "owner", "Test"),
  );
});
test("zero payment recheck preserves actual funds received time", () => {
  const { s, o, now } = fixture();
  s.products[0].skus[0].stock = 0;
  recordPayment(s, o, now, now);
  assert.equal(o.status, "reconcile");
  const original = o.paidAt;
  recordPayment(s, o, new Date(+now + 30000), new Date(+now + 30000), 0);
  assert.equal(o.paidAt, original);
});
test("refunded reconciliation cannot be converted into a paid order without funds", () => {
  const { s, o, now } = fixture();
  s.products[0].skus[0].stock = 0;
  recordPayment(s, o, now, now);
  execute(
    s,
    {
      type: "refund",
      id: o.id,
      data: { amount: o.payments![0].amount, reason: "Tidak ada stok", returns: [] },
    },
    "owner",
    "Test",
  );
  s.products[0].skus[0].stock = 20;
  assert.throws(() => recordPayment(s, o, now, now, 0));
  assert.notEqual(o.status, "paid");
});
test("GoSend revision snapshots credited funds and outstanding shipping", () => {
  const { s, o, now } = fixture();
  s.products[0].skus[0].stock = 0;
  recordPayment(s, o, now, now);
  const credit = o.payments![0].amount;
  execute(
    s,
    {
      type: "fulfillment",
      id: o.id,
      data: { method: "gosend", shipping: 10000, address: "Alamat contoh" },
    },
    "owner",
    "Test",
  );
  const snap = o.revisions.at(-1)!;
  assert.equal((snap as unknown as { credited: number }).credited, credit);
  assert.equal((snap as unknown as { balanceDue: number }).balanceDue, 10000);
});

test("superseded promo edits cannot extend the historical active period", () => {
  const s = createSeed();
  const original = s.promos[0];
  const stale = structuredClone(original);
  execute(s, { type: "promo", data: { ...original, enabled: false } }, "owner", "Test");
  const boundary = original.validUntil;
  assert.throws(() => execute(s, { type: "promo", data: stale }, "owner", "Test"));
  assert.equal(original.validUntil, boundary);
  assert.equal(
    s.promos.some((p) => promotionActive(p, new Date(Date.parse(boundary!) + 1))),
    false,
  );
});

test("a second partial return restores only the remaining sold quantity", () => {
  const { s, o, now } = fixture();
  const sku = s.products[0].skus[0];
  const initial = sku.stock;
  recordPayment(s, o, now, now);
  assert.equal(sku.stock, initial - 2);
  const refund = {
    type: "refund",
    id: o.id,
    data: {
      amount: sku.price,
      reason: "Retur satu barang",
      returns: [{ skuId: sku.id, quantity: 1 }],
    },
  };
  execute(s, refund, "owner", "Test");
  assert.equal(sku.stock, initial - 1);
  execute(s, refund, "owner", "Test");
  assert.equal(sku.stock, initial);
  assert.equal(o.refunds.length, 2);
  assert.throws(() => execute(s, refund, "owner", "Test"));
});

test("unfulfilled reconciliation cannot return inventory that was never sold", () => {
  const { s, o, now } = fixture();
  const sku = s.products[0].skus[0];
  sku.stock = 0;
  recordPayment(s, o, now, now);
  assert.equal(o.status, "reconcile");
  assert.throws(() =>
    execute(
      s,
      {
        type: "refund",
        id: o.id,
        data: {
          amount: sku.price,
          reason: "Tidak ada stok",
          returns: [{ skuId: sku.id, quantity: 1 }],
        },
      },
      "owner",
      "Test",
    ),
  );
  assert.equal(sku.stock, 0);
});
