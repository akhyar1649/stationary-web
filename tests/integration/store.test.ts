import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DemoStore } from "../../src/server/store.ts";

test("first reads persist one shared seed so promo timestamps do not restart", async () => {
  const dir = await mkdtemp(join(tmpdir(), "stationary-seed-"));
  const path = join(dir, "demo.json");
  try {
    const store = new DemoStore(path);
    const [first, second] = await Promise.all([store.read(), store.read()]);
    const persisted = JSON.parse(await readFile(path, "utf8"));
    assert.equal(first.promos[0].end, second.promos[0].end);
    assert.equal(first.promos[0].end, persisted.promos[0].end);
    assert.equal((await new DemoStore(path).read()).promos[0].end, first.promos[0].end);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("mutations are serialized, persistent, and rollback on failure", async () => {
  const dir = await mkdtemp(join(tmpdir(), "stationary-test-"));
  const path = join(dir, "demo.json");
  try {
    const store = new DemoStore(path);
    await Promise.all(
      Array.from({ length: 10 }, () =>
        store.mutate((s) => {
          s.version++;
        }),
      ),
    );
    const state = await store.read();
    assert.equal(state.version, 11);
    await assert.rejects(
      store.mutate((s) => {
        s.version = 999;
        throw Error("abort");
      }),
    );
    assert.equal((await new DemoStore(path).read()).version, 11);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
