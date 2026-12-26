"use client";
import { useState } from "react";
import type { DemoState, Product, ServicePrice } from "@/lib/types";
import { money, available } from "@/lib/domain";
import { Field, Modal, Submit, type Save } from "@/components/admin-ui";
import { request } from "@/lib/client";
import { rackGroup } from "./display";
export function CatalogAdmin({ state, save }: { state: DemoState; save: Save }) {
  const [editing, setEditing] = useState<Product | null>(null),
    [q, setQ] = useState("");
  const blank = (): Product => ({
    id: crypto.randomUUID(),
    slug: "",
    name: "",
    description: "",
    category: state.categories[0],
    image: "/images/pens.webp",
    published: true,
    createdAt: new Date().toISOString(),
    skus: [{ id: crypto.randomUUID(), label: "", price: 2500, stock: 0, rack: "A-01" }],
  });
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Produk & katalog</h1>
          <p className="muted">Kelola barang, varian, foto, dan publikasi.</p>
        </div>
        <button type="button" className="button primary" onClick={() => setEditing(blank())}>
          + Tambah produk
        </button>
      </div>
      <input
        className="admin-search"
        aria-label="Cari produk admin"
        placeholder="Cari nama, varian, atau nomor rak…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="table-scroll" role="region" aria-label="Katalog produk" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Produk</th>
              <th>Kategori</th>
              <th>Harga mulai</th>
              <th>Stok tersedia</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {state.products
              .filter((p) =>
                [p.name, ...p.skus.flatMap((s) => [s.label, s.rack])]
                  .join(" ")
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              )
              .map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <small>{p.skus.length} pilihan</small>
                  </td>
                  <td>{p.category}</td>
                  <td>{money(Math.min(...p.skus.map((x) => x.price)))}</td>
                  <td>{p.skus.reduce((n, s) => n + available(s, state.orders), 0)}</td>
                  <td>
                    <span className="badge">{p.published ? "Tampil" : "Disembunyikan"}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setEditing(structuredClone(p))}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <Modal title={editing.name || "Produk baru"} onClose={() => setEditing(null)}>
          <ProductForm initial={editing} state={state} save={save} close={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
function ProductForm({
  initial,
  state,
  save,
  close,
}: {
  initial: Product;
  state: DemoState;
  save: Save;
  close: () => void;
}) {
  const [baseVersion] = useState(state.version);
  const [p, setP] = useState(initial),
    [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await save("product", {
            ...p,
            expectedVersion: baseVersion,
            slug:
              p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + p.id.slice(0, 6),
          })
        )
          close();
      }}
    >
      <div className="form-grid">
        <Field label="Nama produk">
          <input required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
        </Field>
        <Field label="Kategori">
          <select value={p.category} onChange={(e) => setP({ ...p, category: e.target.value })}>
            {state.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Foto lokal">
          <select value={p.image} onChange={(e) => setP({ ...p, image: e.target.value })}>
            {["pens", "paper", "folders", "desk", "pencils", "office"].map((x) => (
              <option key={x} value={"/images/" + x + ".webp"}>
                {x}
              </option>
            ))}
            {!["pens", "paper", "folders", "desk", "pencils", "office"].some(
              (x) => p.image === `/images/${x}.webp`,
            ) && <option value={p.image}>Foto unggahan</option>}
          </select>
        </Field>
        <Field label="Unggah foto (maks. 8 MB)">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const f = new FormData();
                f.set("image", file);
                const d = await request<{ path: string }>("upload", f);
                setP({ ...p, image: d.path });
                setError("");
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          />
        </Field>
      </div>
      <Field label="Deskripsi">
        <textarea
          rows={3}
          value={p.description}
          onChange={(e) => setP({ ...p, description: e.target.value })}
        />
      </Field>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={p.published}
          onChange={(e) => setP({ ...p, published: e.target.checked })}
        />{" "}
        Tampilkan kepada pelanggan
      </label>
      <h3>Varian & stok fisik</h3>
      <p className="fine-print">
        Nama varian boleh kosong untuk barang tanpa varian. Nomor rak hanya untuk pengelola.
      </p>
      {p.skus.map((sku, i) => (
        <fieldset className="sku-row" key={sku.id}>
          <legend>Pilihan {i + 1}</legend>
          {(["label", "price", "stock", "rack"] as const).map((key) => (
            <Field
              key={key}
              label={
                {
                  label: "Varian (opsional)",
                  price: "Harga (Rp)",
                  stock: "Stok fisik",
                  rack: "Nomor rak",
                }[key]
              }
            >
              <input
                required={key !== "label"}
                type={key === "price" || key === "stock" ? "number" : "text"}
                min="0"
                value={sku[key]}
                onChange={(e) =>
                  setP({
                    ...p,
                    skus: p.skus.map((x, j) =>
                      j === i
                        ? {
                            ...x,
                            [key]:
                              key === "price" || key === "stock"
                                ? Number(e.target.value)
                                : e.target.value,
                          }
                        : x,
                    ),
                  })
                }
              />
            </Field>
          ))}
          {p.skus.length > 1 && (
            <button
              type="button"
              className="text-button danger"
              onClick={() => setP({ ...p, skus: p.skus.filter((x) => x.id !== sku.id) })}
            >
              Hapus pilihan
            </button>
          )}
        </fieldset>
      ))}
      <div className="action-row">
        <button
          className="button secondary"
          type="button"
          onClick={() =>
            setP({
              ...p,
              skus: [
                ...p.skus,
                { id: crypto.randomUUID(), label: "", price: 0, stock: 0, rack: "A-01" },
              ],
            })
          }
        >
          + Varian
        </button>
        <Submit />
      </div>
      {error && (
        <p className="notice warning" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
export function StockAdmin({ state, save }: { state: DemoState; save: Save }) {
  const [q, setQ] = useState(""),
    [id, setId] = useState(""),
    [rack, setRack] = useState("");
  const groups = [
    ...new Set(state.products.flatMap((p) => p.skus.map((s) => rackGroup(s.rack)))),
  ].sort();
  const rows = state.products
    .flatMap((p) => p.skus.map((s) => ({ p, s })))
    .filter(
      ({ p, s }) =>
        (!rack || rackGroup(s.rack) === rack) &&
        `${p.name} ${s.label} ${s.rack}`.toLowerCase().includes(q.toLowerCase()),
    );
  return (
    <>
      <h1>Inventaris & nomor rak</h1>
      <p className="muted">Stok tersedia sudah dikurangi reservasi aktif.</p>
      <div className="inventory-filters">
        <label>
          Huruf rak
          <select value={rack} onChange={(e) => setRack(e.target.value)}>
            <option value="">Semua rak</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g === "_" ? "Tanpa awalan huruf" : g}
              </option>
            ))}
          </select>
        </label>
        <input
          aria-label="Cari inventaris"
          className="admin-search"
          placeholder="Cari barang, varian, atau rak…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="table-scroll" role="region" aria-label="Inventaris barang" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Barang / varian</th>
              <th>Rak</th>
              <th>Fisik</th>
              <th>Ditahan</th>
              <th>Tersedia</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, s }) => (
              <tr key={s.id}>
                <td>
                  {p.name}
                  <small>{s.label || "Tanpa varian"}</small>
                </td>
                <td>
                  <b className="rack">{s.rack}</b>
                </td>
                <td>{s.stock}</td>
                <td>{s.stock - available(s, state.orders)}</td>
                <td>{available(s, state.orders)}</td>
                <td>
                  <button type="button" className="text-button" onClick={() => setId(s.id)}>
                    Sesuaikan
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={6} className="empty">
                  Tidak ada barang yang sesuai. Coba pencarian atau huruf rak lain.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {id && (
        <Modal title="Sesuaikan stok" onClose={() => setId("")}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (
                await save("stock", {
                  skuId: id,
                  delta: Number(f.get("delta")),
                  reason: f.get("reason"),
                })
              )
                setId("");
            }}
          >
            <Field label="Perubahan (+ tambah / − kurangi)">
              <input name="delta" type="number" required step="1" />
            </Field>
            <Field label="Alasan">
              <input name="reason" required placeholder="Contoh: barang masuk dari pemasok" />
            </Field>
            <Submit />
          </form>
        </Modal>
      )}
    </>
  );
}
export function ServicesAdmin({ state, save }: { state: DemoState; save: Save }) {
  const [edit, setEdit] = useState<ServicePrice | null>(null);
  return (
    <>
      <div className="section-heading">
        <h1>Harga jasa</h1>
        <button
          type="button"
          className="button primary"
          onClick={() =>
            setEdit({
              id: crypto.randomUUID(),
              name: "",
              spec: "",
              unit: "lembar",
              price: 0,
              published: true,
            })
          }
        >
          + Tambah jasa
        </button>
      </div>
      <div className="table-scroll" role="region" aria-label="Harga jasa" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Spesifikasi</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {state.services.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.spec}</td>
                <td>
                  {money(s.price)} / {s.unit}
                </td>
                <td>{s.published ? "Tampil" : "Tersembunyi"}</td>
                <td>
                  <button type="button" className="text-button" onClick={() => setEdit(s)}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title="Harga jasa" onClose={() => setEdit(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (
                await save("service", {
                  ...edit,
                  name: f.get("name"),
                  spec: f.get("spec"),
                  unit: f.get("unit"),
                  price: Number(f.get("price")),
                  published: f.get("published") === "on",
                })
              )
                setEdit(null);
            }}
          >
            {(["name", "spec", "unit", "price"] as const).map((k) => (
              <Field
                key={k}
                label={
                  { name: "Nama", spec: "Spesifikasi", unit: "Satuan", price: "Harga (Rp)" }[k]
                }
              >
                <input
                  name={k}
                  required
                  defaultValue={edit[k]}
                  type={k === "price" ? "number" : "text"}
                  min="0"
                />
              </Field>
            ))}
            <label className="checkbox">
              <input type="checkbox" name="published" defaultChecked={edit.published} /> Tampilkan
            </label>
            <Submit />
          </form>
        </Modal>
      )}
    </>
  );
}
