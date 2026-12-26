"use client";

import { Field, Submit, type Save } from "@/components/admin-ui";
import { money } from "@/lib/domain";
import type { Order } from "@/lib/types";
import styles from "./orders.module.css";
import { paymentAmounts } from "./payment-amounts";

function returnableItems(order: Order) {
  const stockDeducted = order.stockDeducted ?? ["paid", "ready", "sent", "completed"].includes(order.status);
  if (!stockDeducted) return [];

  const items = new Map<string, { skuId: string; name: string; remaining: number }>();
  for (const line of order.lines) {
    if (!line.skuId) continue;
    const existing = items.get(line.skuId);
    if (existing) existing.remaining += line.quantity;
    else items.set(line.skuId, { skuId: line.skuId, name: line.name, remaining: line.quantity });
  }
  for (const refund of order.refunds) {
    for (const item of refund.returns) {
      const existing = items.get(item.skuId);
      if (existing) existing.remaining -= item.quantity;
    }
  }
  return [...items.values()].filter((item) => item.remaining > 0);
}

export function RefundForm({ order, save }: { order: Order; save: Save }) {
  const { received, refunded, refundable } = paymentAmounts(order);
  const items = returnableItems(order);
  return (
    <details className="shipping-details">
      <summary>Refund / retur manual (pemilik)</summary>
      <dl className={styles.totals} aria-label="Ringkasan dana refund">
        <div><dt>Dana diterima</dt><dd>{money(received)}</dd></div>
        <div><dt>Refund sebelumnya</dt><dd>{money(refunded)}</dd></div>
        <div className={styles.grandTotal}><dt>Sisa yang bisa direfund</dt><dd>{money(refundable)}</dd></div>
      </dl>
      {refundable === 0 ? (
        <p className="notice">
          {received === 0
            ? "Tidak ada pembayaran tercatat untuk pesanan ini. Refund memerlukan catatan dana yang sudah diverifikasi."
            : "Seluruh dana yang tercatat sudah direfund."}
        </p>
      ) : (
        <form onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const fields = new FormData(form);
          const returns = items
            .map(({ skuId }) => ({ skuId, quantity: Number(fields.get(`return-${skuId}`)) }))
            .filter(({ quantity }) => quantity > 0);
          if (await save("refund", {
            amount: Number(fields.get("amount")),
            reason: fields.get("reason"),
            returns,
          }, order.id)) form.reset();
        }}>
          <Field label="Nominal refund (Rp)">
            <input name="amount" type="number" min="1" max={Math.min(refundable, 1_000_000_000)} required />
          </Field>
          <Field label="Alasan sesuai kesepakatan WA">
            <input name="reason" required />
          </Field>
          {items.length > 0 && (
            <>
              <p className="muted">Isi jumlah barang yang benar-benar kembali dan masih layak jual. Biarkan 0 jika tidak ada.</p>
              <div className={`table-scroll ${styles.returnTable}`} role="region" aria-label="Barang yang bisa diretur" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Barang / varian</th>
                      <th scope="col">Batas retur</th>
                      <th scope="col">Kembali layak jual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(({ skuId, name, remaining }) => (
                      <tr key={skuId}>
                        <th scope="row">{name}</th>
                        <td>{remaining}</td>
                        <td>
                          <input
                            aria-label={`Jumlah kembali layak jual: ${name} (${skuId})`}
                            name={`return-${skuId}`}
                            type="number"
                            min="0"
                            max={Math.min(remaining, 1_000_000_000)}
                            defaultValue="0"
                            required
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <Submit>Catat refund manual</Submit>
        </form>
      )}
    </details>
  );
}
