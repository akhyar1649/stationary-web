"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  Printer,
  Receipt,
  CalendarDays,
  Users,
  Settings,
  ArrowUpRight,
  Menu,
  LogOut,
  RotateCcw,
  PencilRuler,
  X,
} from "lucide-react";
import type { Account, DemoState } from "@/lib/types";
import { action, request, RequestError } from "@/lib/client";
import { available, dateTime, statusLabel, money, total } from "@/lib/domain";
import { CatalogAdmin, StockAdmin, ServicesAdmin } from "./catalog-admin";
import { PromotionsAdmin, SettingsAdmin, AccountsAdmin } from "./settings-admin";
import { OrdersAdmin } from "@/features/orders/orders-admin";
import { newestFirst } from "./display";
const menus = [
  ["", "Ringkasan", LayoutDashboard],
  ["produk", "Produk", Package],
  ["stok", "Inventaris", Boxes],
  ["jasa", "Harga jasa", Printer],
  ["pesanan", "Pesanan", Receipt],
  ["promo", "Promo ongkir", CalendarDays],
  ["akun", "Akun pengelola", Users],
  ["pengaturan", "Pengaturan", Settings],
] as const;
export function Dashboard({ section }: { section: string }) {
  const [data, setData] = useState<{ state: DemoState; account: Account } | null>(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState<{ message: string; key: number } | null>(null),
    [busy, setBusy] = useState(false),
    [menu, setMenu] = useState(false);
  const router = useRouter();
  const saving = useRef(false);
  const refreshAfterSave = useRef(false);
  const loadSequence = useRef(0);
  const authExpired = useRef(false);
  const unauthorized = useCallback(
    (e: unknown) => {
      if (!(e instanceof RequestError) || e.status !== 401) return false;
      authExpired.current = true;
      setData(null);
      setError("");
      setNotice(null);
      router.replace("/admin/login");
      return true;
    },
    [router],
  );
  useEffect(() => {
    const expired = () => unauthorized(new RequestError("Sesi berakhir.", 401));
    window.addEventListener("demo-session-expired", expired);
    return () => window.removeEventListener("demo-session-expired", expired);
  }, [unauthorized]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const viewport = window.matchMedia("(max-width: 767px)");
    const closeOnDesktop = () => {
      if (!viewport.matches) setMenu(false);
    };
    viewport.addEventListener("change", closeOnDesktop);
    return () => viewport.removeEventListener("change", closeOnDesktop);
  }, []);
  useEffect(() => {
    if (!menu || !sidebarRef.current) return;
    const sidebar = sidebarRef.current;
    const controls = () =>
      Array.from(sidebar.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter(
        (element) => element.getClientRects().length > 0,
      );
    controls()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false);
      } else if (event.key === "Tab") {
        const items = controls();
        const first = items[0];
        const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      menuToggleRef.current?.focus();
    };
  }, [menu]);
  const load = useCallback(async () => {
    const sequence = ++loadSequence.current;
    try {
      const response = await request<{ state: DemoState; account: Account }>("admin");
      if (authExpired.current || sequence !== loadSequence.current) return false;
      setData({
        ...response,
        state: {
          ...response.state,
          products: newestFirst(response.state.products),
          orders: newestFirst(response.state.orders),
          services: newestFirst(response.state.services),
          accounts: newestFirst(response.state.accounts),
          promos: [...response.state.promos].reverse(),
        },
      });
      refreshAfterSave.current = false;
      setError("");
      return true;
    } catch (e) {
      if (sequence === loadSequence.current && !unauthorized(e))
        setError(
          refreshAfterSave.current
            ? "Perubahan sudah tersimpan, tetapi data terbaru belum dapat dimuat. Muat ulang halaman untuk memperbarui daftar."
            : (e as Error).message,
        );
      return false;
    }
  }, [unauthorized]);
  useEffect(() => {
    load();
    window.addEventListener("demo-change", load);
    const timer = setInterval(load, 30000);
    return () => {
      window.removeEventListener("demo-change", load);
      clearInterval(timer);
    };
  }, [load]);
  useEffect(() => {
    const c = new BroadcastChannel("stationary-demo");
    c.onmessage = () => load();
    return () => c.close();
  }, [load]);
  async function save(type: string, payload?: unknown, id?: string) {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    setError("");
    setNotice(null);
    try {
      await action(type, payload, id);
      refreshAfterSave.current = true;
    } catch (e) {
      if (!unauthorized(e)) {
        setError((e as Error).message);
        window.dispatchEvent(new CustomEvent("demo-error", { detail: (e as Error).message }));
      }
      saving.current = false;
      setBusy(false);
      return false;
    }
    const messages: Record<string, string> = {
      product: data?.state.products.some((p) => p.id === (payload as { id?: string })?.id)
        ? "Produk berhasil diperbarui."
        : "Produk berhasil ditambahkan.",
      stock: "Stok berhasil disesuaikan.",
      service: "Harga jasa berhasil disimpan.",
      order: "Draft pesanan berhasil disimpan.",
      promo: "Jadwal promo berhasil disimpan.",
      account: "Akun pengelola berhasil disimpan.",
      settings: "Pengaturan berhasil disimpan.",
    };
    const refreshed = await load();
    if (!authExpired.current) {
      setNotice({ message: messages[type] || "Perubahan berhasil disimpan.", key: Date.now() });
      if (!refreshed)
        setError(
          "Perubahan sudah tersimpan, tetapi data terbaru belum dapat dimuat. Muat ulang halaman untuk memperbarui daftar.",
        );
    }
    saving.current = false;
    setBusy(false);
    return true;
  }
  if (!data)
    return (
      <main id="main" className="empty">
        <h1>Dashboard demo</h1>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <Link href="/admin/login" className="button primary">
              Masuk demo
            </Link>
            <button type="button" className="button secondary" onClick={load}>
              Coba lagi
            </button>
          </>
        ) : (
          <p role="status">Memuat data…</p>
        )}
      </main>
    );
  const { state: s, account: a } = data,
    owner = a.role === "owner";
  const allowed = !["akun", "pengaturan"].includes(section) || owner;
  return (
    <div className="admin-shell">
      <aside
        id="admin-sidebar"
        ref={sidebarRef}
        className={"admin-sidebar " + (menu ? "open" : "")}
        role={menu ? "dialog" : undefined}
        aria-modal={menu ? true : undefined}
        aria-label="Navigasi pengelola"
      >
        <button
          type="button"
          className="icon-button admin-drawer-close"
          aria-label="Tutup menu admin"
          onClick={() => setMenu(false)}
        >
          <X />
        </button>
        <Link href="/" className="admin-brand">
          <PencilRuler />
          Ruang pengelola
        </Link>
        <span className="sidebar-caption">DEMO OPERASIONAL</span>
        <nav>
          {menus
            .filter(([key]) => owner || !["akun", "pengaturan"].includes(key))
            .map(([key, label, Icon]) => (
              <Link
                key={key}
                href={"/admin" + (key ? "/" + key : "")}
                aria-current={section === key ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" target="_blank">
            Buka toko <ArrowUpRight size={16} />
          </Link>
          <span>
            {a.name}
            <small>{owner ? "Pemilik" : "Staf"} · akun demo</small>
          </span>
          <button
            type="button"
            onClick={async () => {
              try {
                await request("logout", {});
              } catch (e) {
                if (!unauthorized(e)) {
                  setError((e as Error).message);
                  return;
                }
              }
              authExpired.current = true;
              setData(null);
              router.replace("/admin/login");
            }}
          >
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>
      {menu && (
        <button
          type="button"
          className="menu-scrim"
          tabIndex={-1}
          aria-label="Tutup menu"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="admin-workspace" inert={menu}>
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-button admin-menu-toggle"
            id="admin-menu-toggle"
            ref={menuToggleRef}
            aria-label="Buka menu admin"
            aria-expanded={menu}
            aria-controls="admin-sidebar"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
          <span>Workspace / {menus.find(([k]) => k === section)?.[1] || "Halaman"}</span>
          <div>
            <span className="badge">Mode demo</span>
            {owner && (
              <button
                type="button"
                className="text-button"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Reset seluruh data demo ke contoh awal? Semua perubahan demo akan dihapus.",
                    )
                  )
                    save("reset");
                }}
              >
                <RotateCcw size={15} /> Reset demo
              </button>
            )}
          </div>
        </header>
        <main id="main" className="admin-main" aria-busy={busy}>
          {error && (
            <div className="notice warning" role="alert">
              {error}
              <button type="button" className="text-button" onClick={() => setError("")}>
                Tutup
              </button>
            </div>
          )}
          {notice && (
            <div className="toast" role="status" key={notice.key}>
              {notice.message}
              <button type="button" className="text-button" onClick={() => setNotice(null)}>
                Tutup
              </button>
            </div>
          )}
          <fieldset className="workspace-fieldset" disabled={busy}>
            {!allowed ? (
              <div className="empty">
                <h1>Akses terbatas</h1>
                <p>Halaman ini hanya untuk pemilik.</p>
              </div>
            ) : section === "produk" ? (
              <CatalogAdmin state={s} save={save} />
            ) : section === "stok" ? (
              <StockAdmin state={s} save={save} />
            ) : section === "jasa" ? (
              <ServicesAdmin state={s} save={save} />
            ) : section === "pesanan" ? (
              <OrdersAdmin state={s} save={save} role={a.role} />
            ) : section === "promo" ? (
              <PromotionsAdmin state={s} save={save} role={a.role} />
            ) : section === "akun" ? (
              <AccountsAdmin state={s} save={save} />
            ) : section === "pengaturan" ? (
              <SettingsAdmin state={s} save={save} />
            ) : section === "" ? (
              <>
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">SELAMAT DATANG KEMBALI</span>
                    <h1>Hari yang baik untuk produktif.</h1>
                    <p className="muted">Pantau dan siapkan kebutuhan pelanggan Anda.</p>
                  </div>
                  <Link href="/admin/pesanan" className="button primary">
                    Kelola pesanan →
                  </Link>
                </div>
                <div className="metric-grid">
                  {[
                    ["Produk dalam katalog", s.products.length, "produk"],
                    [
                      "Pesanan menunggu",
                      s.orders.filter((o) => o.status === "awaiting").length,
                      "pesanan",
                    ],
                    [
                      "Siap dipenuhi",
                      s.orders.filter((o) => ["paid", "ready"].includes(o.status)).length,
                      "pesanan",
                    ],
                    [
                      "Pilihan stok habis",
                      s.products.flatMap((p) => p.skus).filter((x) => available(x, s.orders) === 0)
                        .length,
                      "pilihan",
                    ],
                  ].map(([label, n, unit]) => (
                    <div className="metric" key={label}>
                      <span>{label}</span>
                      <strong>
                        {n}
                        <small>{unit}</small>
                      </strong>
                    </div>
                  ))}
                </div>
                <section className="panel">
                  <div className="section-heading">
                    <h2>Pesanan terbaru</h2>
                    <Link href="/admin/pesanan">Lihat semua →</Link>
                  </div>
                  <div
                    className="table-scroll"
                    role="region"
                    aria-label="Pesanan terbaru"
                    tabIndex={0}
                  >
                    <table>
                      <thead>
                        <tr>
                          <th>Pelanggan</th>
                          <th>Status</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.orders.slice(0, 5).map((o) => (
                          <tr key={o.id}>
                            <td>
                              {o.customer}
                              <small>{o.number || "Draft"}</small>
                            </td>
                            <td>
                              <span className="badge">{statusLabel[o.status]}</span>
                            </td>
                            <td>{money(total(o))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
                <section className="panel">
                  <h2>Aktivitas terakhir</h2>
                  {s.audit.length ? (
                    s.audit.slice(0, 8).map((x) => (
                      <div className="audit-row" key={x.id}>
                        <strong>{x.actor}</strong>
                        <span>{x.action}</span>
                        <small>{dateTime(x.at)}</small>
                      </div>
                    ))
                  ) : (
                    <p className="muted">Belum ada perubahan. Mulai dari katalog atau pesanan.</p>
                  )}
                </section>
              </>
            ) : (
              <div className="empty">
                <h1>Halaman tidak ditemukan.</h1>
                <Link href="/admin">Kembali ke ringkasan</Link>
              </div>
            )}
          </fieldset>
        </main>
      </div>
    </div>
  );
}
