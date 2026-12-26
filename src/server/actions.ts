import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { DemoState, Role, Order } from "../lib/types.ts";
import { available, getSku, issueInvoice, lineTotal, recordPayment, total } from "../lib/domain.ts";
import { createSeed } from "./seed.ts";
const text = z.string().trim().min(1).max(200);
const num = z.number().int().min(0).max(1000000000);
const line = z.object({
  skuId: z.string().optional(),
  name: text,
  quantity: num.min(1),
  price: num,
  discountType: z.enum(["rupiah", "percent"]),
  discount: z.number().min(0),
});
const method = z.enum(["pickup", "free", "gosend"]);
export function execute(s: DemoState, input: unknown, role: Role, actor: string) {
  const cmd = z
    .object({ type: text, id: z.string().optional(), data: z.unknown().optional() })
    .parse(input);
  const now = new Date();
  const owner = ["settings", "account", "promo", "refund", "reset"].includes(cmd.type);
  if (owner && role !== "owner") throw Error("Hanya pemilik yang dapat melakukan tindakan ini.");
  const findOrder = () => {
    const o = s.orders.find((o) => o.id === cmd.id);
    if (!o) throw Error("Pesanan tidak ditemukan.");
    return o;
  };
  if (cmd.type === "reset") {
    Object.assign(s, createSeed());
  } else if (cmd.type === "category") {
    const name = text.parse(cmd.data);
    if (!s.categories.includes(name)) s.categories.push(name);
  } else if (cmd.type === "product") {
    const { expectedVersion, ...p } = z
      .object({
        expectedVersion: num,
        id: z.string(),
        name: text,
        slug: text,
        description: z.string().max(3000),
        category: text,
        image: z.string().regex(/^\/(?:images|media)\/[a-z0-9-]+\.webp$/),
        published: z.boolean(),
        createdAt: z.string(),
        skus: z
          .array(
            z.object({ id: text, label: z.string().max(100), price: num, stock: num, rack: text }),
          )
          .min(1),
      })
      .parse(cmd.data);
    if (!s.categories.includes(p.category)) throw Error("Kategori tidak ditemukan.");
    if (new Set(p.skus.map((x) => x.id)).size !== p.skus.length)
      throw Error("Identitas varian harus unik.");
    const old = s.products.find((x) => x.id === p.id);
    if (expectedVersion !== s.version)
      throw Error("Data telah berubah. Tutup formulir dan buka ulang sebelum menyimpan.");
    if (s.products.some((x) => x.id !== p.id && x.slug === p.slug))
      throw Error("Slug produk sudah dipakai.");
    for (const sku of p.skus) {
      const current = getSku(s, sku.id);
      if (current && !old?.skus.some((x) => x.id === sku.id))
        throw Error("Identitas varian sudah dipakai.");
      const held = current ? current.stock - available(current, s.orders) : 0;
      if (sku.stock < held) throw Error("Stok fisik tidak boleh lebih kecil dari stok ditahan.");
    }
    for (const removed of old?.skus.filter((x) => !p.skus.some((y) => y.id === x.id)) || [])
      if (s.orders.some((o) => o.lines.some((l) => l.skuId === removed.id)))
        throw Error("Varian yang pernah dipesan tidak dapat dihapus.");
    if (old) Object.assign(old, p);
    else s.products.push(p);
  } else if (cmd.type === "stock") {
    const d = z.object({ skuId: text, delta: z.number().int(), reason: text }).parse(cmd.data);
    const sku = getSku(s, d.skuId);
    if (!sku) throw Error("Barang tidak ditemukan.");
    if (sku.stock + d.delta < sku.stock - available(sku, s.orders))
      throw Error("Koreksi melebihi stok bebas.");
    sku.stock += d.delta;
  } else if (cmd.type === "service") {
    const v = z
      .object({ id: text, name: text, spec: text, unit: text, price: num, published: z.boolean() })
      .parse(cmd.data);
    const old = s.services.find((x) => x.id === v.id);
    if (old) Object.assign(old, v);
    else s.services.push(v);
  } else if (cmd.type === "order") {
    const d = z
      .object({
        customer: text,
        phone: z.string().max(30),
        lines: z.array(line).min(1),
        method,
        distance: z.number().min(0).max(10000),
        shipping: num,
        address: z.string().max(1000),
        notes: z.string().max(2000),
      })
      .parse(cmd.data);
    d.lines.forEach(lineTotal);
    const old = cmd.id ? s.orders.find((o) => o.id === cmd.id) : undefined;
    if (old && old.status !== "draft") throw Error("Rincian hanya dapat diubah saat draft.");
    const o: Order = {
      id: randomUUID(),
      number: "",
      ...d,
      status: "draft",
      createdAt: now.toISOString(),
      expiresAt: "",
      paidAt: "",
      verifiedAt: "",
      schedule: "",
      refunds: [],
      revisions: [],
    };
    if (old) Object.assign(old, d);
    else s.orders.unshift(o);
  } else if (cmd.type === "issue") issueInvoice(s, findOrder(), now);
  else if (cmd.type === "payment") {
    const d = z.object({ receivedAt: text, amount: num }).parse(cmd.data);
    recordPayment(s, findOrder(), new Date(d.receivedAt), now, d.amount);
  } else if (cmd.type === "cancel") {
    const o = findOrder();
    if (!["draft", "awaiting", "expired"].includes(o.status) || o.payments?.length)
      throw Error("Pesanan ini perlu penyelesaian manual.");
    o.status = "cancelled";
  } else if (cmd.type === "status") {
    const o = findOrder();
    const target = z.enum(["ready", "sent", "completed"]).parse(cmd.data);
    const allowed: Record<string, string[]> = {
      paid: ["ready"],
      ready: o.method === "pickup" ? ["completed"] : ["sent"],
      sent: ["completed"],
    };
    if (!allowed[o.status]?.includes(target)) throw Error("Urutan status tidak valid.");
    o.status = target;
  } else if (cmd.type === "fulfillment") {
    const o = findOrder();
    if (o.status !== "reconcile") throw Error("Hanya untuk pesanan rekonsiliasi.");
    const d = z
      .object({
        method: z.enum(["pickup", "gosend"]),
        shipping: num,
        address: z.string().max(1000),
      })
      .parse(cmd.data);
    if (d.method === "gosend" && !d.address.trim()) throw Error("Alamat wajib diisi.");
    Object.assign(o, d);
    if (o.method === "pickup") o.shipping = 0;
    const prev = o.revisions.at(-1);
    if (prev)
      o.revisions.push({
        ...structuredClone(prev),
        method: o.method,
        address: o.address,
        shipping: o.shipping,
        total: total(o),
        credited:
          (o.payments || []).reduce((n, p) => n + p.amount, 0) -
          o.refunds.reduce((n, r) => n + r.amount, 0),
        balanceDue: Math.max(
          0,
          total(o) -
            (o.payments || []).reduce((n, p) => n + p.amount, 0) +
            o.refunds.reduce((n, r) => n + r.amount, 0),
        ),
        issuedAt: now.toISOString(),
      });
  } else if (cmd.type === "refund") {
    const o = findOrder();
    if (!["paid", "ready", "sent", "completed", "reconcile"].includes(o.status))
      throw Error("Belum ada dana yang dapat direfund.");
    const d = z
      .object({
        amount: num.min(1),
        reason: text,
        returns: z.array(z.object({ skuId: text, quantity: num.min(1) })),
      })
      .parse(cmd.data);
    const received = (o.payments || []).reduce((n, p) => n + p.amount, 0),
      refunded = o.refunds.reduce((n, r) => n + r.amount, 0);
    if (d.amount > received - refunded) throw Error("Refund melebihi dana yang diterima.");
    const grouped = new Map<string, number>();
    for (const r of d.returns) grouped.set(r.skuId, (grouped.get(r.skuId) || 0) + r.quantity);
    const stockDeducted =
      o.stockDeducted ?? ["paid", "ready", "sent", "completed"].includes(o.status);
    for (const [id, n] of grouped) {
      const sold = o.lines.filter((l) => l.skuId === id).reduce((a, l) => a + l.quantity, 0),
        returned = o.refunds
          .flatMap((r) => r.returns)
          .filter((r) => r.skuId === id)
          .reduce((a, r) => a + r.quantity, 0);
      if (!stockDeducted || n > sold - returned || !getSku(s, id))
        throw Error("Jumlah retur tidak valid.");
    }
    for (const [id, n] of grouped) getSku(s, id)!.stock += n;
    o.stockDeducted = stockDeducted;
    o.refunds.push({ ...d, at: now.toISOString() });
    if (o.status !== "completed") {
      o.status = "reconcile";
      o.problem = "Refund dicatat; pemenuhan dihentikan untuk penyelesaian manual.";
    }
  } else if (cmd.type === "promo") {
    const p = z
      .object({
        id: text,
        name: text,
        enabled: z.boolean(),
        kind: z.enum(["once", "weekly"]),
        start: z.string(),
        end: z.string(),
        days: z.array(z.number().int().min(0).max(6)),
        startTime: z.string(),
        endTime: z.string(),
      })
      .parse(cmd.data);
    if (
      p.kind === "once" &&
      (!Number.isFinite(Date.parse(p.start)) || Date.parse(p.end) <= Date.parse(p.start))
    )
      throw Error("Periode promo tidak valid.");
    if (
      p.kind === "weekly" &&
      (!p.days.length ||
        ![p.startTime, p.endTime].every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))
    )
      throw Error("Isi hari dan jam promo mingguan.");
    const old = s.promos.find((x) => x.id === p.id);
    if (old?.validUntil)
      throw Error("Jadwal promo telah berubah. Tutup formulir dan buka versi terbaru.");
    if (old) old.validUntil = now.toISOString();
    s.promos.push({ ...p, id: randomUUID(), validFrom: now.toISOString() });
  } else if (cmd.type === "settings") {
    const d = z
      .object({
        name: text,
        wa: z.string().regex(/^$|^\d{10,15}$/),
        address: z.string().max(1000),
        mapUrl: z.string().regex(/^$|^https?:\/\//),
        hours: text,
        openDays: z.array(z.number().int().min(0).max(6)).min(1),
        holidays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
        payment: text,
      })
      .parse(cmd.data);
    s.settings = d;
  } else if (cmd.type === "account") {
    const d = z
      .object({ id: text, name: text, role: z.enum(["owner", "staff"]), active: z.boolean() })
      .parse(cmd.data);
    const old = s.accounts.find((a) => a.id === d.id);
    if (
      old &&
      old.role === "owner" &&
      (!d.active || d.role !== "owner") &&
      s.accounts.filter((a) => a.role === "owner" && a.active).length === 1
    )
      throw Error("Minimal satu pemilik harus aktif.");
    if (old) Object.assign(old, d);
    else s.accounts.push(d);
  } else throw Error("Tindakan tidak dikenali.");
  s.version++;
  s.audit.unshift({
    id: randomUUID(),
    at: now.toISOString(),
    actor,
    action: `${cmd.type}${cmd.id ? " · " + cmd.id : ""}`,
  });
  s.audit = s.audit.slice(0, 500);
}
