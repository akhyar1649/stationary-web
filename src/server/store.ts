import { readFile, mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { DemoState } from "../lib/types.ts";
import { createSeed } from "./seed.ts";
export class DemoStore {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(privatePath: string) {
    this.path = privatePath;
  }
  private path: string;
  private async persist(s: DemoState) {
    await mkdir(dirname(this.path), { recursive: true });
    const temp = this.path + "." + randomUUID() + ".tmp";
    await writeFile(temp, JSON.stringify(s), { mode: 0o600 });
    await rename(temp, this.path);
  }
  private async load(): Promise<DemoState> {
    try {
      return JSON.parse(await readFile(this.path, "utf8"));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") {
        const seed = createSeed();
        await this.persist(seed);
        return seed;
      }
      throw Error("Data demo tidak dapat dibaca. Pulihkan backup atau reset demo.");
    }
  }
  read() {
    return this.enqueue(async () => {
      const s = await this.load();
      for (const o of s.orders)
        if (o.status === "awaiting" && Date.parse(o.expiresAt) <= Date.now()) o.status = "expired";
      return s;
    });
  }
  mutate<T>(fn: (s: DemoState) => T | Promise<T>): Promise<T> {
    return this.enqueue(async () => {
      const s = await this.load();
      for (const o of s.orders)
        if (o.status === "awaiting" && Date.parse(o.expiresAt) <= Date.now()) o.status = "expired";
      const result = await fn(s);
      await this.persist(s);
      return result;
    });
  }
  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const task = this.queue.then(fn);
    this.queue = task.catch(() => undefined);
    return task;
  }
}
const globalStore = globalThis as typeof globalThis & { stationaryStore?: DemoStore };
export const store = (globalStore.stationaryStore ??= new DemoStore(
  process.env.DEMO_DATA_FILE || resolve(".runtime/demo.json"),
));
