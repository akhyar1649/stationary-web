import type {
  CatalogQuery,
  DemoState,
  Line,
  Order,
  Product,
  Promo,
  PublicProduct,
  Sku,
} from "./types.ts";
export const money = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
export const localDate = (d: Date) =>
  new Date(d.getTime() + 9 * 3600000).toISOString().slice(0, 10);
export const dateTime = (v: string) =>
  v
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Jayapura",
      }).format(new Date(v)) + " WIT"
    : "—";
export function lineTotal(l: Pick<Line, "quantity" | "price" | "discount" | "discountType">) {
  if (
    !Number.isInteger(l.quantity) ||
    l.quantity < 1 ||
    !Number.isSafeInteger(l.price) ||
    l.price < 0 ||
    !Number.isFinite(l.discount) ||
    l.discount < 0
  )
    throw Error("Jumlah, harga, atau diskon tidak valid.");
  const base = l.quantity * l.price;
  const discount =
    l.discountType === "percent" ? Math.round((base * l.discount) / 100) : l.discount;
  if (
    !Number.isSafeInteger(base) ||
    !Number.isSafeInteger(discount) ||
    discount > base ||
    (l.discountType === "percent" && l.discount > 100)
  )
    throw Error("Diskon melebihi nilai baris.");
  return base - discount;
}
export const subtotal = (o: Pick<Order, "lines">) => o.lines.reduce((n, l) => n + lineTotal(l), 0);
export const total = (o: Pick<Order, "lines" | "shipping">) => subtotal(o) + o.shipping;
export function promoWindows(p: Promo, now: Date): [number, number][] {
  if (p.kind === "once") return [[Date.parse(p.start), Date.parse(p.end)]];
  const local = new Date(now.getTime() + 9 * 3600000);
  const base =
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - 9 * 3600000;
  const [sh, sm] = p.startTime.split(":").map(Number);
  const [eh, em] = p.endTime.split(":").map(Number);
  const a = sh * 60 + sm,
    b = eh * 60 + em;
  return Array.from({ length: 10 }, (_, i) => base + (i - 1) * 86400000)
    .filter((t) => p.days.includes(new Date(t + 9 * 3600000).getUTCDay()))
    .map((t) => [t + a * 60000, t + (b <= a ? 1440 + b : b) * 60000]);
}
export function promotionActive(p: Promo, now: Date) {
  const t = now.getTime();
  return (
    p.enabled &&
    (!p.validFrom || t >= Date.parse(p.validFrom)) &&
    (!p.validUntil || t < Date.parse(p.validUntil)) &&
    promoWindows(p, now).some(([a, b]) => t >= a && t < b)
  );
}
export function promotionDisplay(promos: Promo[], now: Date) {
  const active = promos.find((p) => promotionActive(p, now));
  const windows = promos
    .filter((p) => p.enabled && !p.validUntil)
    .flatMap((p) => promoWindows(p, now).map(([start, end]) => ({ p, start, end })));
  const current = active
    ? windows.find((w) => w.p.id === active.id && w.start <= +now && w.end > +now)
    : undefined;
  const next = windows.filter((w) => w.start > +now).sort((a, b) => a.start - b.start)[0];
  return {
    active: !!active,
    name: (current || next)?.p.name || "",
    until: current?.end || next?.start || 0,
  };
}
export function freeDelivery(net: number, distance: number, promo: boolean) {
  return Number.isFinite(distance) && distance >= 0 && distance <= 4 && (net >= 50000 || promo);
}
export function deliveryDay(paid: Date, openDays: number[], holidays: string[]) {
  if (!openDays.length) throw Error("Pilih minimal satu hari operasional.");
  const d = new Date(paid.getTime() + 9 * 3600000);
  if (d.getUTCHours() >= 15) d.setUTCDate(d.getUTCDate() + 1);
  for (let i = 0; i < 370; i++) {
    const day = d.toISOString().slice(0, 10);
    if (openDays.includes(d.getUTCDay()) && !holidays.includes(day)) return day;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  throw Error("Tidak ditemukan hari operasional.");
}
export function available(sku: Sku, orders: Order[], now = new Date(), except = "") {
  const reserved = orders
    .filter((o) => o.id !== except && o.status === "awaiting" && Date.parse(o.expiresAt) > +now)
    .flatMap((o) => o.lines)
    .filter((l) => l.skuId === sku.id)
    .reduce((n, l) => n + l.quantity, 0);
  return Math.max(0, sku.stock - reserved);
}
export function publicProduct(p: Product, orders: Order[], now = new Date()): PublicProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    description: p.description,
    image: p.image,
    published: p.published,
    createdAt: p.createdAt,
    skus: p.skus.map((s) => ({
      id: s.id,
      label: s.label,
      price: s.price,
      available: available(s, orders, now),
    })),
  };
}
export function queryCatalog(state: DemoState, q: CatalogQuery) {
  let items = state.products
    .filter(
      (p) =>
        p.published &&
        (!q.q || p.name.toLowerCase().includes(q.q.toLowerCase())) &&
        (!q.category || p.category === q.category),
    )
    .map((p) => publicProduct(p, state.orders));
  if (q.availability)
    items = items.filter((p) =>
      q.availability === "available"
        ? p.skus.some((s) => s.available > 0)
        : p.skus.every((s) => s.available === 0),
    );
  const price = (p: PublicProduct) => Math.min(...p.skus.map((s) => s.price));
  items.sort(
    (a, b) =>
      (q.sort === "price-asc"
        ? price(a) - price(b)
        : q.sort === "price-desc"
          ? price(b) - price(a)
          : q.sort === "name"
            ? a.name.localeCompare(b.name, "id")
            : b.createdAt.localeCompare(a.createdAt)) || a.id.localeCompare(b.id),
  );
  const pages = Math.max(1, Math.ceil(items.length / 24));
  const page = Math.max(1, Math.min(pages, Math.floor(q.page || 1)));
  return { items: items.slice((page - 1) * 24, page * 24), total: items.length, page, pages };
}
export const getSku = (s: DemoState, id: string) =>
  s.products.flatMap((p) => p.skus).find((sku) => sku.id === id);
function checkStock(s: DemoState, o: Order, now: Date) {
  const grouped = new Map<string, number>();
  for (const l of o.lines)
    if (l.skuId) grouped.set(l.skuId, (grouped.get(l.skuId) || 0) + l.quantity);
  for (const [id, n] of grouped) {
    const sku = getSku(s, id);
    if (!sku || available(sku, s.orders, now, o.id) < n)
      throw Error("Stok tidak mencukupi. Periksa ulang pesanan.");
  }
}
export function issueInvoice(s: DemoState, o: Order, now = new Date()) {
  if (o.status !== "draft") throw Error("Hanya draft yang dapat diterbitkan.");
  if (!o.customer.trim() || !o.lines.length)
    throw Error("Isi pelanggan dan minimal satu baris pesanan.");
  o.lines.forEach(lineTotal);
  checkStock(s, o, now);
  if (o.method !== "pickup" && !o.address.trim()) throw Error("Alamat pengiriman wajib diisi.");
  if (
    o.method === "free" &&
    !freeDelivery(
      subtotal(o),
      o.distance,
      s.promos.some((p) => promotionActive(p, now)),
    )
  )
    throw Error("Belum memenuhi syarat gratis ongkir. Pilih ambil di toko atau GoSend.");
  if (o.method !== "gosend") o.shipping = 0;
  o.number = `INV-${localDate(now).replaceAll("-", "")}-${String(s.orders.filter((x) => x.number).length + 1).padStart(4, "0")}`;
  o.status = "awaiting";
  o.expiresAt = new Date(+now + 3600000).toISOString();
  o.revisions.push({
    number: o.number,
    issuedAt: now.toISOString(),
    expiresAt: o.expiresAt,
    lines: structuredClone(o.lines),
    shipping: o.shipping,
    customer: o.customer,
    address: o.address,
    method: o.method,
    total: total(o),
  });
}
export function recordPayment(
  s: DemoState,
  o: Order,
  paid: Date,
  now = new Date(),
  amount?: number,
) {
  if (o.refunds.length)
    throw Error(
      "Pesanan dengan refund memerlukan penyelesaian manual dan tidak dapat dibayar ulang melalui pemeriksaan ini.",
    );
  if (!["awaiting", "expired", "reconcile"].includes(o.status))
    throw Error("Pesanan tidak menunggu pembayaran.");
  if (!Number.isFinite(+paid) || +paid > +now || +paid < Date.parse(o.createdAt))
    throw Error("Waktu penerimaan dana tidak valid.");
  const received = (o.payments || []).reduce((n, p) => n + p.amount, 0);
  const add = amount ?? Math.max(0, total(o) - received);
  if (!Number.isSafeInteger(add) || add < 0 || received + add > total(o))
    throw Error("Nominal pembayaran tidak valid.");
  if (add) {
    o.payments ||= [];
    o.payments.push({ amount: add, receivedAt: paid.toISOString(), verifiedAt: now.toISOString() });
  }
  const events = [...(o.payments || [])].sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
  let accumulated = 0;
  const completeEvent = events.find((event) => {
    accumulated += event.amount;
    return accumulated >= total(o);
  });
  const actualPaid = new Date(
    completeEvent?.receivedAt || events.at(-1)?.receivedAt || paid.toISOString(),
  );
  o.paidAt = actualPaid.toISOString();
  o.verifiedAt = now.toISOString();
  o.problem = "";
  try {
    if (received + add < total(o)) throw Error("Total revisi belum lunas.");
    if (
      o.method === "free" &&
      !freeDelivery(
        subtotal(o),
        o.distance,
        s.promos.some((p) => promotionActive(p, actualPaid)),
      )
    )
      throw Error("Promo telah berakhir saat dana diterima. Sepakati ambil di toko atau GoSend.");
    checkStock(s, o, now);
  } catch (e) {
    o.status = "reconcile";
    o.problem = (e as Error).message;
    return;
  }
  for (const l of o.lines)
    if (l.skuId) {
      const sku = getSku(s, l.skuId);
      if (sku) sku.stock -= l.quantity;
    }
  o.stockDeducted = true;
  o.status = "paid";
  o.schedule =
    o.method === "free"
      ? deliveryDay(actualPaid, s.settings.openDays, s.settings.holidays) + " · 16.00–18.00 WIT"
      : "";
}
export const statusLabel: Record<string, string> = {
  draft: "Draft",
  awaiting: "Menunggu pembayaran",
  expired: "Kedaluwarsa",
  reconcile: "Perlu rekonsiliasi",
  paid: "Lunas · disiapkan",
  ready: "Siap diambil / dikirim",
  sent: "Dalam pengiriman",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};
