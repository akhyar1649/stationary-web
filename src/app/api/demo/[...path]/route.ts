import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { store } from "@/server/store";
import { execute } from "@/server/actions";
import { queryCatalog, publicProduct } from "@/lib/domain";
export const runtime = "nodejs";
const globals = globalThis as typeof globalThis & {
  demoSessions?: Map<string, { accountId: string; expires: number }>;
};
const sessions = (globals.demoSessions ??= new Map());
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
async function handleGet(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  if (process.env.DEMO_MODE === "false") return json({ error: "Mode demo dinonaktifkan." }, 404);
  const p = (await ctx.params).path.join("/");
  const s = await store.read();
  if (p === "catalog") {
    const q = req.nextUrl.searchParams;
    return json(
      queryCatalog(s, {
        q: q.get("q") || "",
        category: q.get("category") || "",
        availability: q.get("availability") || "",
        sort: q.get("sort") || "",
        page: Number(q.get("page")) || 1,
      }),
    );
  }
  if (p.startsWith("product/")) {
    const product = s.products.find(
      (x) => x.published && (x.slug === p.slice(8) || x.id === p.slice(8)),
    );
    return product
      ? json(publicProduct(product, s.orders))
      : json({ error: "Produk tidak ditemukan." }, 404);
  }
  if (p === "public")
    return json({
      settings: s.settings,
      categories: s.categories,
      services: s.services.filter((x) => x.published),
      promos: s.promos.filter((x) => !x.validUntil),
      serverTime: new Date().toISOString(),
      version: s.version,
      demoAccounts: s.accounts
        .filter((a) => a.active)
        .map((a) => ({ id: a.id, name: a.name, role: a.role })),
    });
  const session = sessions.get(req.cookies.get("demo-session")?.value || "");
  const account =
    session && session.expires > Date.now()
      ? s.accounts.find((a) => a.id === session.accountId && a.active)
      : undefined;
  if (!account) return json({ error: "Silakan masuk ke demo." }, 401);
  if (p === "admin") return json({ state: s, account });
  return json({ error: "Tidak ditemukan." }, 404);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  if (process.env.DEMO_MODE === "false") return json({ error: "Mode demo dinonaktifkan." }, 404);
  if (req.headers.get("origin") !== `${req.nextUrl.protocol}//${req.headers.get("host")}`)
    return json({ error: "Asal permintaan tidak valid." }, 403);
  if (Number(req.headers.get("content-length") || 0) > 9 * 1024 * 1024)
    return json({ error: "Data terlalu besar." }, 413);
  try {
    const p = (await ctx.params).path.join("/");
    if (p === "upload") {
      const session = sessions.get(req.cookies.get("demo-session")?.value || "");
      const state = await store.read();
      if (
        !session ||
        session.expires < Date.now() ||
        !state.accounts.some((a) => a.id === session.accountId && a.active)
      )
        return json({ error: "Silakan masuk demo." }, 401);
      const form = await req.formData();
      const file = form.get("image");
      if (
        !(file instanceof File) ||
        file.size > 8 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      )
        return json({ error: "Gunakan JPG, PNG, atau WebP maksimal 8 MB." }, 400);
      const bytes = Buffer.from(await file.arrayBuffer());
      const output = await sharp(bytes, { limitInputPixels: 40000000 })
        .rotate()
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      const name = "demo-" + randomUUID() + ".webp";
      await mkdir(".runtime/uploads", { recursive: true });
      await writeFile(".runtime/uploads/" + name, output);
      return json({ path: "/media/" + name });
    }
    const body = await req.json();
    const s = await store.read();
    if (p === "login") {
      const account = s.accounts.find((a) => a.id === body.accountId && a.active);
      if (!account) return json({ error: "Akun demo tidak tersedia." }, 400);
      const token = randomUUID();
      sessions.set(token, { accountId: account.id, expires: Date.now() + 8 * 3600000 });
      const res = json({ ok: true });
      res.cookies.set("demo-session", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: req.nextUrl.protocol === "https:",
        path: "/",
        maxAge: 8 * 3600,
      });
      return res;
    }
    if (p === "cart") {
      if (!Array.isArray(body.items) || body.items.length > 200)
        return json({ error: "Keranjang tidak valid." }, 400);
      const result = body.items.map((item: { skuId: string; quantity: number }) => {
        const product = s.products.find(
          (x) => x.published && x.skus.some((k) => k.id === item.skuId),
        );
        const sku =
          product && publicProduct(product, s.orders).skus.find((k) => k.id === item.skuId);
        return {
          skuId: item.skuId,
          quantity: item.quantity,
          sku: sku || null,
          name: product?.name || "Barang tidak tersedia",
        };
      });
      return json({ items: result });
    }
    const token = req.cookies.get("demo-session")?.value || "";
    const session = sessions.get(token);
    const account =
      session && session.expires > Date.now()
        ? s.accounts.find((a) => a.id === session.accountId && a.active)
        : undefined;
    if (!account) return json({ error: "Sesi demo berakhir." }, 401);
    if (p === "logout") {
      sessions.delete(token);
      const res = json({ ok: true });
      res.cookies.delete("demo-session");
      return res;
    }
    if (p === "action") {
      await store.mutate((state) => {
        const current = state.accounts.find((a) => a.id === account.id && a.active);
        if (!current) throw Error("Akun dinonaktifkan.");
        execute(state, body, current.role, current.name);
      });
      return json({ ok: true });
    }
    return json({ error: "Tidak ditemukan." }, 404);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Permintaan gagal." }, 400);
  }
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  try {
    return await handleGet(req, ctx);
  } catch {
    return json(
      { error: "Penyimpanan demo tidak dapat dibaca. Coba lagi atau pulihkan data lokal." },
      500,
    );
  }
}
