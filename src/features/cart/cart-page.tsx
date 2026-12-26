"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, Copy, ArrowRight } from "lucide-react";
import { useCart } from "./context";
import { request } from "@/lib/client";
import { money } from "@/lib/domain";
import type { Settings } from "@/lib/types";
type Checked = {
  skuId: string;
  quantity: number;
  name: string;
  sku: { id: string; label: string; price: number; available: number } | null;
};
export function CartPage({ settings }: { settings: Settings }) {
  const { items, setItems, loaded } = useCart();
  const [checked, setChecked] = useState<Checked[]>([]),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const key = JSON.stringify(items);
  const validate = useCallback(async () => {
    const result = await request<{ items: Checked[] }>("cart", { items: JSON.parse(key) });
    setChecked(result.items);
    return result.items;
  }, [key]);
  useEffect(() => {
    if (loaded) validate().catch((e) => setError(e.message));
  }, [loaded, validate]);
  const changed = checked.some(
    (i) =>
      !i.sku ||
      i.quantity > (i.sku?.available || 0) ||
      items.find((x) => x.skuId === i.skuId)?.price !== i.sku?.price,
  );
  function accept() {
    setItems(
      checked
        .filter((i) => i.sku && i.sku.available > 0)
        .map((i) => ({
          skuId: i.skuId,
          quantity: Math.min(i.quantity, i.sku!.available),
          price: i.sku!.price,
        })),
    );
    setMessage("");
    setError("Keranjang diperbarui sesuai harga dan stok terbaru.");
  }
  async function prepare() {
    setBusy(true);
    setError("");
    try {
      const fresh = await validate();
      if (
        fresh.some(
          (i) =>
            !i.sku ||
            i.quantity > i.sku.available ||
            items.find((x) => x.skuId === i.skuId)?.price !== i.sku.price,
        )
      ) {
        setError("Harga atau stok berubah. Tinjau dan perbarui keranjang.");
        return;
      }
      setMessage(
        "Halo, saya ingin memesan:\n" +
          fresh
            .map(
              (i) =>
                `• ${i.name}${i.sku?.label ? " (" + i.sku.label + ")" : ""} × ${i.quantity} — ${money(i.quantity * i.sku!.price)}`,
            )
            .join("\n") +
          "\n\nEstimasi subtotal: " +
          money(fresh.reduce((n, i) => n + i.quantity * i.sku!.price, 0)) +
          "\nMohon konfirmasi ketersediaan, harga final, dan metode pengambilan/pengiriman.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const net = checked.reduce((n, i) => n + i.quantity * (i.sku?.price || 0), 0);
  if (!loaded)
    return (
      <div className="skeleton" role="status">
        Memuat keranjang…
      </div>
    );
  if (!items.length)
    return (
      <div className="empty">
        <ShoppingBag size={42} />
        <h1>Keranjang masih kosong.</h1>
        <p>Temukan teman baru untuk meja kerja dan tas sekolah Anda.</p>
        <Link href="/produk" className="button primary">
          Jelajahi produk <ArrowRight size={17} />
        </Link>
      </div>
    );
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">SELANGKAH LEBIH DEKAT</span>
          <h1>Keranjang Anda.</h1>
        </div>
        <Link href="/produk">Lanjut belanja →</Link>
      </div>
      <div className="cart-layout">
        <section aria-label="Barang di keranjang">
          {checked.map((i) => (
            <article className="cart-row" key={i.skuId}>
              <div>
                <h2>{i.name}</h2>
                <span>{i.sku?.label || "Tanpa varian"}</span>
                <p className="muted">
                  {i.sku
                    ? `${money(i.sku.price)} · ${i.sku.available} tersedia`
                    : "Barang tidak lagi tersedia"}
                </p>
              </div>
              <label>
                Jumlah
                <input
                  aria-label={"Jumlah " + i.name}
                  type="number"
                  min="1"
                  max={i.sku?.available || 1}
                  value={i.quantity}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isInteger(n) && n > 0) {
                      setItems(items.map((x) => (x.skuId === i.skuId ? { ...x, quantity: n } : x)));
                      setMessage("");
                    }
                  }}
                />
              </label>
              <strong>{money(i.quantity * (i.sku?.price || 0))}</strong>
              <button
                type="button"
                className="icon-button"
                aria-label={"Hapus " + i.name}
                onClick={() => {
                  setItems(items.filter((x) => x.skuId !== i.skuId));
                  setMessage("");
                }}
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
          {changed && (
            <div className="notice warning">
              <p>Harga, stok, atau ketersediaan telah berubah. Mohon tinjau keranjang.</p>
              <button className="button secondary" type="button" onClick={accept}>
                Gunakan data terbaru
              </button>
            </div>
          )}
        </section>
        <aside className="summary-card">
          <h2>Ringkasan belanja</h2>
          <div className="summary-total">
            <span>Subtotal estimasi</span>
            <strong>{money(net)}</strong>
          </div>
          <p>
            {net >= 50000
              ? "Minimum belanja reguler tercapai."
              : "Tambah " + money(50000 - net) + " untuk mencapai minimum gratis ongkir reguler."}
          </p>
          <p className="fine-print">
            Antar gratis maks. 4 km rute jalan. Saat promo, tanpa minimum belanja bila dana diterima
            selama promo. Ongkir dan harga akhir dikonfirmasi admin.
          </p>
          <button
            type="button"
            className="button primary wide"
            disabled={busy || changed || !checked.length}
            onClick={prepare}
          >
            {busy ? "Memeriksa…" : "Siapkan pesan WhatsApp"}
            <ArrowRight size={16} />
          </button>
          <small>Barang di keranjang belum menahan stok.</small>
        </aside>
      </div>
      {error && (
        <p className="notice warning" role="status">
          {error}
        </p>
      )}
      {message && (
        <section className="message-preview">
          <h2>Pesan siap dikirim.</h2>
          <p>Tinjau ringkasan berikut, lalu kirim melalui WhatsApp.</p>
          <textarea aria-label="Pratinjau pesan WhatsApp" value={message} readOnly rows={8} />
          <div className="action-row">
            <button
              type="button"
              className="button secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  setError("Ringkasan disalin.");
                } catch {
                  setError("Pilih dan salin teks ringkasan secara manual.");
                }
              }}
            >
              <Copy size={16} />
              Salin ringkasan
            </button>
            {settings.wa ? (
              <a
                className="button primary"
                href={`https://wa.me/${settings.wa}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noreferrer"
              >
                Buka WhatsApp <ArrowRight size={16} />
              </a>
            ) : (
              <p className="muted">Nomor WA belum diisi. Pemilik dapat mengaturnya di dashboard.</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
