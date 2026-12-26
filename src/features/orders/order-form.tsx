"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Field, Submit, type Save } from "@/components/admin-ui";
import { lineTotal, money } from "@/lib/domain";
import type { DemoState, Line, Method, Order } from "@/lib/types";
import styles from "./orders.module.css";

const maxValue = 1_000_000_000;
const numericFields = [
  { key: "quantity", label: "Jumlah", min: 1 },
  { key: "price", label: "Harga satuan", min: 0 },
  { key: "discount", label: "Diskon per baris", min: 0 },
] as const;

type DraftLine = Omit<Line, "quantity" | "price" | "discount"> & {
  id: number;
  quantity: string;
  price: string;
  discount: string;
};

function draftLine({ quantity, price, discount, ...line }: Line, id: number): DraftLine {
  return { ...line, id, quantity: String(quantity), price: String(price), discount: String(discount) };
}

function preview({ id, quantity, price, discount, ...details }: DraftLine) {
  const line = { ...details, quantity: Number(quantity), price: Number(price), discount: Number(discount) };
  const base = line.quantity * line.price;
  if (
    !quantity || !price || !discount ||
    line.quantity > maxValue || line.price > maxValue
  )
    return { line, base: null, net: null, error: "Periksa jumlah, harga satuan, dan diskon." };
  try {
    return { line, base, net: lineTotal(line), error: "" };
  } catch (error) {
    return { line, base: Number.isSafeInteger(base) && base >= 0 ? base : null, net: null, error: (error as Error).message };
  }
}

export function OrderForm({ state, initial, save, close }: {
  state: DemoState;
  initial?: Order;
  save: Save;
  close: () => void;
}) {
  const id = useId();
  const [lines, setLines] = useState(() => (initial?.lines || []).map(draftLine));
  const nextId = useRef(lines.length);
  const [added, setAdded] = useState<number | null>(null);
  const [method, setMethod] = useState<Method>(initial?.method || "pickup");
  const [shipping, setShipping] = useState(String(initial?.shipping ?? 0));
  const scroller = useRef<HTMLDivElement>(null);
  const skus = state.products.flatMap((product) => product.skus.map((sku) => ({ product, sku })));
  const previews = lines.map(preview);
  const validRows = previews.every(({ net }) => net !== null);
  const base = previews.reduce((sum, row) => sum + (row.base ?? 0), 0);
  const net = previews.reduce((sum, row) => sum + (row.net ?? 0), 0);
  const shippingCost = method === "gosend" ? Number(shipping) : 0;
  const validShipping = method !== "gosend" || (
    shipping !== "" && Number.isInteger(shippingCost) && shippingCost >= 0 && shippingCost <= maxValue
  );
  const invoiceTotal = net + shippingCost;
  const validTotal = validRows && validShipping && Number.isSafeInteger(invoiceTotal) && Number.isSafeInteger(base);
  const canSave = lines.length > 0 && validTotal;

  useEffect(() => {
    if (added !== null && scroller.current) {
      scroller.current.scrollTo({ top: scroller.current.scrollHeight, left: 0 });
    }
  }, [added]);

  function add(value: string) {
    const match = skus.find(({ sku }) => sku.id === value);
    const service = state.services.find((item) => item.id === value);
    const row = draftLine({
      skuId: match?.sku.id,
      name: match
        ? [match.product.name, match.sku.label].filter(Boolean).join(" · ")
        : service?.name || "Jasa sesuai kesepakatan",
      quantity: 1,
      price: match?.sku.price ?? service?.price ?? 0,
      discountType: "rupiah",
      discount: 0,
    }, nextId.current++);
    setLines((current) => [...current, row]);
    setAdded(row.id);
  }

  function update(rowId: number, fields: Partial<DraftLine>) {
    setLines((current) => current.map((row) => row.id === rowId ? { ...row, ...fields } : row));
  }

  function numberInput(row: DraftLine, field: typeof numericFields[number], index: number, error: string) {
    const max = field.key === "discount"
      ? row.discountType === "percent" ? 100 : undefined
      : maxValue;
    return (
      <input
        aria-label={`${field.label} baris ${index + 1}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error-${row.id}` : undefined}
        type="number"
        min={field.min}
        max={max}
        step={field.key === "discount" && row.discountType === "percent" ? "any" : "1"}
        required
        value={row[field.key]}
        onChange={(event) => update(row.id, { [field.key]: event.target.value })}
      />
    );
  }

  return (
    <form onSubmit={async (event) => {
      event.preventDefault();
      if (!canSave) return;
      const form = new FormData(event.currentTarget);
      if (await save("order", {
        customer: form.get("customer"),
        phone: form.get("phone"),
        lines: previews.map(({ line }) => line),
        method,
        distance: Number(form.get("distance") || 0),
        shipping: shippingCost,
        address: form.get("address"),
        notes: form.get("notes"),
      }, initial?.id)) close();
    }}>
      <div className="form-grid">
        <Field label="Nama pelanggan">
          <input name="customer" required defaultValue={initial?.customer} />
        </Field>
        <Field label="Kontak WA">
          <input name="phone" defaultValue={initial?.phone} />
        </Field>
      </div>
      <Field label="Tambahkan barang atau jasa">
        <select value="" onChange={(event) => add(event.target.value)}>
          <option value="" disabled>Pilih dari katalog / jasa</option>
          <optgroup label="Barang">
            {skus.map(({ product, sku }) => (
              <option key={sku.id} value={sku.id}>
                {product.name} {sku.label} · {money(sku.price)}
              </option>
            ))}
          </optgroup>
          <optgroup label="Jasa">
            {state.services.map((service) => (
              <option key={service.id} value={service.id}>{service.name} · {money(service.price)}</option>
            ))}
            <option value="custom">Jasa khusus</option>
          </optgroup>
        </select>
      </Field>
      {lines.length > 0 ? (
        <>
          <p className={styles.scrollHint}>Geser tabel untuk melihat semua kolom.</p>
          <div className={`table-scroll ${styles.items}`} ref={scroller} role="region" aria-label="Daftar barang dan jasa dalam draft" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Barang / jasa</th>
                  <th scope="col">Jumlah</th>
                  <th scope="col">Harga satuan</th>
                  <th scope="col">Sebelum diskon</th>
                  <th scope="col">Diskon per baris</th>
                  <th scope="col">Setelah diskon</th>
                  <th scope="col">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((row, index) => {
                  const amount = previews[index];
                  return (
                    <tr key={row.id} className={row.id === added ? styles.added : undefined}>
                      <th scope="row">
                        <textarea
                          aria-label={`Uraian baris ${index + 1}`}
                          required
                          rows={2}
                          value={row.name}
                          onChange={(event) => update(row.id, { name: event.target.value })}
                        />
                      </th>
                      <td>{numberInput(row, numericFields[0], index, amount.error)}</td>
                      <td>{numberInput(row, numericFields[1], index, amount.error)}</td>
                      <td>{amount.base === null ? "—" : money(amount.base)}</td>
                      <td>
                        <div className={styles.discount}>
                          {numberInput(row, numericFields[2], index, amount.error)}
                          <select
                            aria-label={`Jenis diskon baris ${index + 1}`}
                            value={row.discountType}
                            onChange={(event) => update(row.id, { discountType: event.target.value as Line["discountType"] })}
                          >
                            <option value="rupiah">Rp</option>
                            <option value="percent">%</option>
                          </select>
                        </div>
                      </td>
                      <td>
                        <strong>{amount.net === null ? "—" : money(amount.net)}</strong>
                        {amount.error && <small id={`${id}-error-${row.id}`} className={styles.lineError}>{amount.error}</small>}
                      </td>
                      <td>
                        <button
                          className="icon-button danger"
                          type="button"
                          aria-label={`Hapus baris ${index + 1}: ${row.name}`}
                          onClick={() => setLines((current) => current.filter((item) => item.id !== row.id))}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="muted">Pilih barang atau jasa untuk mengisi daftar pesanan.</p>
      )}
      <dl className={styles.totals} aria-label="Ringkasan tagihan">
        <div><dt>Subtotal sebelum diskon</dt><dd>{validRows ? money(base) : "—"}</dd></div>
        <div><dt>Total diskon</dt><dd>{validRows ? money(base - net) : "—"}</dd></div>
        <div><dt>Ongkir</dt><dd>{validShipping ? money(shippingCost) : "—"}</dd></div>
        <div className={styles.grandTotal}>
          <dt>Total tagihan</dt>
          <dd><output aria-label="Total tagihan">{validTotal ? money(invoiceTotal) : "—"}</output></dd>
        </div>
      </dl>
      {validRows && validShipping && !validTotal && (
        <p className="notice warning" role="alert">Total tagihan melebihi batas nominal yang didukung.</p>
      )}
      <Field label="Metode pemenuhan">
        <select value={method} onChange={(event) => setMethod(event.target.value as Method)}>
          <option value="pickup">Ambil di toko</option>
          <option value="free">Antar gratis terjadwal</option>
          <option value="gosend">GoSend manual</option>
        </select>
      </Field>
      {method === "free" && (
        <Field label="Jarak rute jalan yang diperiksa admin (km)">
          <input name="distance" type="number" min="0" max="4" step="0.01" required defaultValue={initial?.distance || 0} />
        </Field>
      )}
      {method === "gosend" && (
        <Field label="Ongkir yang disepakati (Rp)">
          <input name="shipping" type="number" min="0" max={maxValue} required value={shipping} onChange={(event) => setShipping(event.target.value)} aria-invalid={!validShipping || undefined} />
          {!validShipping && <span>Masukkan ongkir dalam rupiah bulat (0–{money(maxValue)}).</span>}
        </Field>
      )}
      <Field label="Alamat pengiriman">
        <textarea name="address" required={method !== "pickup"} defaultValue={initial?.address} />
      </Field>
      <Field label="Catatan / kesiapan jasa">
        <textarea name="notes" defaultValue={initial?.notes} />
      </Field>
      <Submit disabled={!canSave}>Simpan draft</Submit>
    </form>
  );
}
