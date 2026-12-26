"use client";
import { useState } from "react";
import type { DemoState, Order, Role } from "@/lib/types";
import { money, total, subtotal, dateTime, statusLabel, lineTotal } from "@/lib/domain";
import { Field, Modal, Submit, type Save } from "@/components/admin-ui";
import { OrderForm } from "./order-form";
import { RefundForm } from "./refund-form";
import { paymentAmounts } from "./payment-amounts";
export function OrdersAdmin({ state, save, role }: { state: DemoState; save: Save; role: Role }) {
  const [filter, setFilter] = useState(""),
    [edit, setEdit] = useState<Order | "new" | null>(null),
    [selected, setSelected] = useState(""),
    [pdfError, setPdfError] = useState("");
  const current = state.orders.find((o) => o.id === selected);
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Pesanan & tagihan</h1>
          <p className="muted">Catat hasil kesepakatan WA, lalu siapkan pesanan.</p>
        </div>
        <button type="button" className="button primary" onClick={() => setEdit("new")}>
          + Pesanan baru
        </button>
      </div>
      <select
        aria-label="Filter status pesanan"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="">Semua status</option>
        {Object.entries(statusLabel).map(([v, l]) => (
          <option value={v} key={v}>
            {l}
          </option>
        ))}
      </select>
      <div className="table-scroll" role="region" aria-label="Daftar pesanan" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Nomor / pelanggan</th>
              <th>Status</th>
              <th>Total</th>
              <th>Pemenuhan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {state.orders
              .filter((o) => !filter || o.status === filter)
              .map((o) => (
                <tr key={o.id}>
                  <td>
                    <strong>{o.number || "Draft"}</strong>
                    <small>{o.customer}</small>
                  </td>
                  <td>
                    <span className={"badge " + o.status}>{statusLabel[o.status]}</span>
                  </td>
                  <td>{money(total(o))}</td>
                  <td>
                    {o.method === "pickup"
                      ? "Ambil di toko"
                      : o.method === "free"
                        ? "Antar gratis"
                        : "GoSend"}
                  </td>
                  <td>
                    <button type="button" className="text-button" onClick={() => setSelected(o.id)}>
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title={edit === "new" ? "Pesanan baru" : "Edit draft"} onClose={() => setEdit(null)} wide>
          <OrderForm
            state={state}
            initial={edit === "new" ? undefined : edit}
            save={save}
            close={() => setEdit(null)}
          />
        </Modal>
      )}
      {current && (
        <Modal
          title={current.number || "Draft · " + current.customer}
          onClose={() => {
            setSelected("");
            setPdfError("");
          }}
        >
          <div className="order-detail">
            <span className={"badge " + current.status}>{statusLabel[current.status]}</span>
            <h3>{current.customer}</h3>
            <p>
              {current.phone} {current.address && " · " + current.address}
            </p>
            <p className="muted">{current.notes}</p>
            <div className="table-scroll" role="region" aria-label="Rincian tagihan" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th>Barang/jasa</th>
                    <th>Jumlah</th>
                    <th>Harga</th>
                    <th>Bersih</th>
                  </tr>
                </thead>
                <tbody>
                  {current.lines.map((l, i) => (
                    <tr key={i}>
                      <td>
                        {l.name}
                        <small>
                          Diskon{" "}
                          {l.discountType === "percent" ? l.discount + "%" : money(l.discount)}
                        </small>
                      </td>
                      <td>{l.quantity}</td>
                      <td>{money(l.price)}</td>
                      <td>{money(lineTotal(l))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="summary-total">
              <span>
                Subtotal {money(subtotal(current))} + ongkir {money(current.shipping)}
              </span>
              <strong>{money(total(current))}</strong>
            </div>
            {current.expiresAt && (
              <p>Tenggat: {dateTime(current.expiresAt)} · reservasi satu jam.</p>
            )}
            {current.schedule && (
              <p className="notice">Jadwal antar: {current.schedule} · konfirmasikan kesiapan.</p>
            )}
            {current.problem && <p className="notice warning">{current.problem}</p>}
            <div className="action-row">
              {current.status === "draft" && (
                <>
                  <button
                    className="button secondary"
                    type="button"
                    onClick={() => {
                      setEdit(current);
                      setSelected("");
                    }}
                  >
                    Edit draft
                  </button>
                  <button
                    className="button primary"
                    type="button"
                    onClick={() => save("issue", undefined, current.id)}
                  >
                    Terbitkan tagihan
                  </button>
                </>
              )}
              {["draft", "awaiting", "expired"].includes(current.status) && (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => {
                    if (confirm("Batalkan pesanan dan lepaskan reservasi?"))
                      save("cancel", undefined, current.id);
                  }}
                >
                  Batalkan
                </button>
              )}
              {current.status === "paid" && (
                <button
                  type="button"
                  className="button primary"
                  onClick={() => save("status", "ready", current.id)}
                >
                  Tandai siap
                </button>
              )}
              {current.status === "ready" && (
                <button
                  type="button"
                  className="button primary"
                  onClick={() =>
                    save("status", current.method === "pickup" ? "completed" : "sent", current.id)
                  }
                >
                  {current.method === "pickup" ? "Sudah diambil" : "Mulai pengiriman"}
                </button>
              )}
              {current.status === "sent" && (
                <button
                  type="button"
                  className="button primary"
                  onClick={() => save("status", "completed", current.id)}
                >
                  Selesaikan pesanan
                </button>
              )}
              {current.revisions.length > 0 && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={async () => {
                    try {
                      setPdfError("Menyiapkan PDF…");
                      const { downloadInvoice } = await import("./pdf");
                      await downloadInvoice(current.revisions.at(-1)!, state.settings, current);
                      setPdfError("PDF berhasil diunduh. Kirim manual melalui WA.");
                    } catch {
                      setPdfError("PDF gagal dibuat. Coba kembali.");
                    }
                  }}
                >
                  Unduh PDF demo
                </button>
              )}
            </div>
            {pdfError && <p role="status">{pdfError}</p>}
            {["awaiting", "expired", "reconcile"].includes(current.status) && (
              <PaymentForm order={current} save={save} />
            )}{" "}
            {current.status === "reconcile" && (
              <form
                className="panel"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  await save(
                    "fulfillment",
                    {
                      method: f.get("method"),
                      shipping: Number(f.get("shipping")),
                      address: f.get("address"),
                    },
                    current.id,
                  );
                }}
              >
                <h3>Revisi metode sesuai kesepakatan WA</h3>
                <Field label="Metode">
                  <select name="method">
                    <option value="pickup">Ambil di toko</option>
                    <option value="gosend">GoSend manual</option>
                  </select>
                </Field>
                <Field label="Ongkir GoSend (Rp)">
                  <input name="shipping" type="number" min="0" defaultValue={current.shipping} />
                </Field>
                <Field label="Alamat">
                  <input name="address" defaultValue={current.address} />
                </Field>
                <Submit>Simpan revisi</Submit>
              </form>
            )}
            {role === "owner" &&
              ["paid", "ready", "sent", "completed", "reconcile"].includes(current.status) && (
                <RefundForm order={current} save={save} />
              )}
            <details className="shipping-details">
              <summary>Riwayat tagihan & pembayaran</summary>
              {current.revisions.map((r, i) => (
                <p key={i}>
                  Versi {i + 1} · {dateTime(r.issuedAt)} · {money(r.total)}
                </p>
              ))}
              {current.payments?.map((p, i) => (
                <p key={i}>
                  Dana {money(p.amount)} diterima {dateTime(p.receivedAt)}; dicatat{" "}
                  {dateTime(p.verifiedAt)}
                </p>
              ))}
              {current.refunds.map((r, i) => (
                <p key={i}>
                  Refund {money(r.amount)} · {r.reason} · {dateTime(r.at)}
                </p>
              ))}
            </details>
          </div>
        </Modal>
      )}
    </>
  );
}
function PaymentForm({ order: o, save }: { order: Order; save: Save }) {
  const { received } = paymentAmounts(o);
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        await save(
          "payment",
          {
            receivedAt: new Date(String(f.get("time")) + "+09:00").toISOString(),
            amount: Number(f.get("amount")),
          },
          o.id,
        );
      }}
    >
      <h3>Verifikasi dana (demo)</h3>
      <p>
        Dana tercatat: {money(received)}. Periksa penerimaan dana melalui layanan pembayaran yang
        sebenarnya.
      </p>
      <Field label="Waktu dana diterima (WIT)">
        <input
          type="datetime-local"
          name="time"
          step="0.001"
          required
          defaultValue={new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 23)}
        />
      </Field>
      <Field label="Nominal dana baru (0 untuk pemeriksaan ulang)">
        <input
          name="amount"
          type="number"
          min="0"
          defaultValue={Math.max(0, total(o) - received)}
          required
          key={total(o) - received}
        />
      </Field>
      <Submit>Catat & periksa pembayaran</Submit>
    </form>
  );
}
