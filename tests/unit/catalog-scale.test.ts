import test from "node:test";
import assert from "node:assert/strict";
import { createSeed } from "../../src/server/seed.ts";
import { queryCatalog } from "../../src/lib/domain.ts";
test("500 products paginate without duplicates, search and empty filtering", () => {
  const s = createSeed();
  s.products = Array.from({ length: 500 }, (_, i) => ({
    ...s.products[i % 60],
    id: "scale-" + i,
    slug: "scale-" + i,
  }));
  const pages = Math.ceil(500 / 24);
  const ids = [];
  for (let page = 1; page <= pages; page++) {
    const r = queryCatalog(s, { page, sort: "price-asc" });
    assert.ok(r.items.length <= 24);
    ids.push(...r.items.map((p) => p.id));
  }
  assert.equal(new Set(ids).size, 500);
  assert.equal(queryCatalog(s, { q: "tidak-ada-sama-sekali" }).total, 0);
  assert.equal(queryCatalog(s, { page: -2 }).page, 1);
});
