import test from "node:test";
import assert from "node:assert/strict";
import { rackGroup, newestFirst } from "../../src/features/admin/display.ts";
test("rack groups normalize letter prefixes and separate unclassified racks", () => {
  assert.equal(rackGroup(" aa-02 "), "AA");
  assert.equal(rackGroup("A12"), "A");
  assert.equal(rackGroup("12-B"), "_");
});
test("newest display uses timestamps or persisted insertion order without mutating data", () => {
  const rows = [
    { id: "old", createdAt: "2026-01-01" },
    { id: "new", createdAt: "2026-11-18" },
  ];
  assert.deepEqual(
    newestFirst(rows).map((x) => x.id),
    ["new", "old"],
  );
  assert.equal(rows[0].id, "old");
  assert.deepEqual(
    newestFirst([{ id: "first" }, { id: "second" }]).map((x) => x.id),
    ["second", "first"],
  );
});
