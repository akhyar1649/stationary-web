"use client";
import { useState } from "react";
import type { Account, DemoState, Promo, Role } from "@/lib/types";
import { dateTime } from "@/lib/domain";
import { Field, Modal, Submit, type Save } from "@/components/admin-ui";
const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export function PromotionsAdmin({
  state,
  role,
  save,
}: {
  state: DemoState;
  role: Role;
  save: Save;
}) {
  const [edit, setEdit] = useState<Promo | null>(null);
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Promo gratis ongkir</h1>
          <p className="muted">Tanpa minimum belanja, tetap maksimal 4 km rute jalan.</p>
        </div>
        {role === "owner" && (
          <button
            type="button"
            className="button primary"
            onClick={() =>
              setEdit({
                id: crypto.randomUUID(),
                name: "",
                enabled: true,
                kind: "once",
                start: "",
                end: "",
                days: [5],
                startTime: "09:00",
                endTime: "12:00",
              })
            }
          >
            + Jadwalkan promo
          </button>
        )}
      </div>
      <div className="promo-admin-list">
        {state.promos
          .filter((p) => !p.validUntil)
          .map((p) => (
            <article className="panel" key={p.id}>
              <span className="badge">{p.enabled ? "Diaktifkan" : "Nonaktif"}</span>
              <h2>{p.name}</h2>
              <p>
                {p.kind === "once"
                  ? `${dateTime(p.start)} — ${dateTime(p.end)}`
                  : p.days.map((d) => dayNames[d]).join(", ") +
                    ` · ${p.startTime}–${p.endTime} WIT`}
              </p>
              <p>
                Waktu dana diterima menentukan hak promo. Jadwal antar mengikuti ketentuan toko.
              </p>
              {role === "owner" && (
                <button type="button" className="button secondary" onClick={() => setEdit(p)}>
                  Edit jadwal
                </button>
              )}
            </article>
          ))}
      </div>
      <h2 className="section-title">Riwayat versi</h2>
      <p className="fine-print">
        {state.promos.filter((p) => p.validUntil).length} versi sebelumnya disimpan untuk evaluasi
        pembayaran historis.
      </p>
      {edit && (
        <Modal title="Jadwal promo (WIT)" onClose={() => setEdit(null)}>
          <PromoForm p={edit} save={save} close={() => setEdit(null)} />
        </Modal>
      )}
    </>
  );
}
function PromoForm({ p, save, close }: { p: Promo; save: Save; close: () => void }) {
  const [kind, setKind] = useState(p.kind),
    [days, setDays] = useState(p.days);
  const local = (s: string) =>
    s ? new Date(Date.parse(s) + 9 * 3600000).toISOString().slice(0, 16) : "";
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (
          await save("promo", {
            id: p.id,
            name: f.get("name"),
            enabled: f.get("enabled") === "on",
            kind,
            days,
            start:
              kind === "once" ? new Date(String(f.get("start")) + ":00+09:00").toISOString() : "",
            end: kind === "once" ? new Date(String(f.get("end")) + ":00+09:00").toISOString() : "",
            startTime: String(f.get("startTime") || ""),
            endTime: String(f.get("endTime") || ""),
          })
        )
          close();
      }}
    >
      <Field label="Nama promo">
        <input name="name" required defaultValue={p.name} />
      </Field>
      <Field label="Jenis jadwal">
        <select value={kind} onChange={(e) => setKind(e.target.value as Promo["kind"])}>
          <option value="once">Satu kali</option>
          <option value="weekly">Mingguan berulang</option>
        </select>
      </Field>
      {kind === "once" ? (
        <div className="form-grid">
          <Field label="Mulai (WIT)">
            <input name="start" required type="datetime-local" defaultValue={local(p.start)} />
          </Field>
          <Field label="Selesai (WIT)">
            <input name="end" required type="datetime-local" defaultValue={local(p.end)} />
          </Field>
        </div>
      ) : (
        <>
          <fieldset>
            <legend>Hari mulai</legend>
            <div className="checkbox-grid">
              {dayNames.map((d, i) => (
                <label key={d}>
                  <input
                    type="checkbox"
                    checked={days.includes(i)}
                    onChange={(e) =>
                      setDays(e.target.checked ? [...days, i] : days.filter((n) => n !== i))
                    }
                  />
                  {d}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="form-grid">
            <Field label="Jam mulai">
              <input name="startTime" type="time" defaultValue={p.startTime} required />
            </Field>
            <Field label="Jam selesai">
              <input name="endTime" type="time" defaultValue={p.endTime} required />
            </Field>
          </div>
          <p className="fine-print">
            Jam selesai sebelum/sama dengan mulai berarti berakhir pada hari berikutnya.
          </p>
        </>
      )}
      <label className="checkbox">
        <input type="checkbox" name="enabled" defaultChecked={p.enabled} /> Aktifkan jadwal
      </label>
      <Submit />
    </form>
  );
}
export function SettingsAdmin({ state, save }: { state: DemoState; save: Save }) {
  const s = state.settings;
  const [days, setDays] = useState(s.openDays);
  return (
    <>
      <h1>Pengaturan toko</h1>
      <p className="muted">Isi data sebenarnya sebelum digunakan untuk transaksi.</p>
      <form
        className="panel settings-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          await save("settings", {
            name: f.get("name"),
            wa: f.get("wa"),
            address: f.get("address"),
            mapUrl: f.get("mapUrl"),
            hours: f.get("hours"),
            openDays: days,
            holidays: String(f.get("holidays"))
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
            payment: f.get("payment"),
          });
        }}
      >
        {(["name", "wa", "address", "mapUrl", "hours", "payment"] as const).map((k) => (
          <Field
            key={k}
            label={
              {
                name: "Nama toko",
                wa: "WhatsApp (kode negara, angka saja)",
                address: "Alamat",
                mapUrl: "Tautan peta",
                hours: "Informasi jam buka (WIT)",
                payment: "Instruksi pembayaran penuh",
              }[k]
            }
          >
            <input
              name={k}
              defaultValue={s[k]}
              required={k === "name" || k === "hours" || k === "payment"}
            />
          </Field>
        ))}
        <fieldset>
          <legend>Hari operasional</legend>
          <div className="checkbox-grid">
            {dayNames.map((d, i) => (
              <label key={d}>
                <input
                  type="checkbox"
                  checked={days.includes(i)}
                  onChange={(e) =>
                    setDays(e.target.checked ? [...days, i] : days.filter((x) => x !== i))
                  }
                />
                {d}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Tanggal libur (YYYY-MM-DD, pisahkan koma)">
          <input name="holidays" defaultValue={s.holidays.join(", ")} />
        </Field>
        <Submit />
      </form>
      <section className="panel">
        <h2>Kategori produk</h2>
        <p>{state.categories.join(" · ")}</p>
        <form
          className="action-row"
          onSubmit={async (e) => {
            e.preventDefault();
            const el = e.currentTarget;
            const name = new FormData(el).get("category");
            if (await save("category", name)) el.reset();
          }}
        >
          <input name="category" aria-label="Kategori baru" required placeholder="Kategori baru" />
          <Submit>Tambah kategori</Submit>
        </form>
      </section>
    </>
  );
}
export function AccountsAdmin({ state, save }: { state: DemoState; save: Save }) {
  const [edit, setEdit] = useState<Account | null>(null);
  return (
    <>
      <div className="section-heading">
        <h1>Akun pengelola</h1>
        <button
          className="button primary"
          type="button"
          onClick={() =>
            setEdit({ id: crypto.randomUUID(), name: "", role: "staff", active: true })
          }
        >
          + Akun demo
        </button>
      </div>
      <p className="notice">
        Akun ini hanya simulasi peran demo. Autentikasi produksi akan menggunakan backend.
      </p>
      <div className="table-scroll" role="region" aria-label="Akun pengelola" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Peran</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {state.accounts.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td>{a.role === "owner" ? "Pemilik" : "Staf"}</td>
                <td>{a.active ? "Aktif" : "Nonaktif"}</td>
                <td>
                  <button type="button" className="text-button" onClick={() => setEdit(a)}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title="Akun demo" onClose={() => setEdit(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (
                await save("account", {
                  id: edit.id,
                  name: f.get("name"),
                  role: f.get("role"),
                  active: f.get("active") === "on",
                })
              )
                setEdit(null);
            }}
          >
            <Field label="Nama">
              <input name="name" defaultValue={edit.name} required />
            </Field>
            <Field label="Peran">
              <select name="role" defaultValue={edit.role}>
                <option value="staff">Staf</option>
                <option value="owner">Pemilik</option>
              </select>
            </Field>
            <label className="checkbox">
              <input name="active" type="checkbox" defaultChecked={edit.active} /> Aktif
            </label>
            <Submit />
          </form>
        </Modal>
      )}
    </>
  );
}
