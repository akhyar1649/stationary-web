"use client";
import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import type { PublicProduct } from "@/lib/types";
import { money } from "@/lib/domain";
import { useCart } from "@/features/cart/context";
export function Purchase({ product: p }: { product: PublicProduct }) {
  const [selected, setSelected] = useState(p.skus.length === 1 ? p.skus[0].id : ""),
    [quantity, setQuantity] = useState(1),
    [notice, setNotice] = useState("");
  const { items, setItems } = useCart();
  const sku = p.skus.find((s) => s.id === selected);
  function add() {
    if (!sku) return;
    const old = items.find((i) => i.skuId === sku.id);
    if (quantity + (old?.quantity || 0) > sku.available) {
      setNotice("Jumlah melebihi stok tersedia. Periksa keranjang Anda.");
      return;
    }
    setItems([
      ...items.filter((i) => i.skuId !== sku.id),
      { skuId: sku.id, quantity: quantity + (old?.quantity || 0), price: sku.price },
    ]);
    setNotice("Barang ditambahkan ke keranjang.");
  }
  return (
    <div className="purchase">
      <h2>
        {sku
          ? money(sku.price)
          : `${money(Math.min(...p.skus.map((s) => s.price)))} – ${money(Math.max(...p.skus.map((s) => s.price)))}`}
      </h2>
      {p.skus.length > 1 && (
        <fieldset>
          <legend>Pilih varian</legend>
          <div className="variant-options">
            {p.skus.map((s) => (
              <button
                type="button"
                key={s.id}
                aria-pressed={selected === s.id}
                className={selected === s.id ? "selected" : ""}
                onClick={() => {
                  setSelected(s.id);
                  setQuantity(1);
                  setNotice("");
                }}
              >
                {s.label}
                {!s.available ? " · habis" : ""}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <p className="stock">
        {sku ? `${sku.available} barang tersedia` : "Pilih varian untuk melihat stok"}
      </p>
      <label className="quantity-label">
        Jumlah
        <input
          aria-label="Jumlah beli"
          type="number"
          min="1"
          max={sku?.available || 1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
        />
      </label>
      <button
        type="button"
        className="button primary wide"
        disabled={!sku || !Number.isInteger(quantity) || quantity < 1 || quantity > sku.available}
        onClick={add}
      >
        <ShoppingBag size={18} /> Tambah ke keranjang
      </button>
      {notice && (
        <p className="notice" role="status">
          <Check size={16} />
          {notice}
        </p>
      )}
      <p className="fine-print">
        Harga dan stok akhir dikonfirmasi melalui WhatsApp. Barang di keranjang belum menahan stok.
      </p>
    </div>
  );
}
