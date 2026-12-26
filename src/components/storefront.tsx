"use client";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  Truck,
  Search,
  Printer,
  PackageCheck,
  PencilRuler,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MobileNavigation } from "./mobile-navigation";
import { useCart } from "@/features/cart/context";
import { promotionDisplay, dateTime } from "@/lib/domain";
import type { Promo, Settings } from "@/lib/types";
const navigation = [
  ["/produk", "Semua produk"],
  ["/layanan", "Print & fotocopy"],
  ["/kebutuhan-kantor-sekolah", "Kantor & sekolah"],
  ["/kontak", "Kontak & pengiriman"],
];
export function Header({ name }: { name: string }) {
  const { items } = useCart();
  const pathname = usePathname();
  const search = useRef<HTMLDialogElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = () => {
    search.current?.close();
    setSearchOpen(false);
  };
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  return (
    <header className="site-header">
      <div className="container header-main">
        <Link
          prefetch={false}
          className="brand"
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <span className="brand-mark">
            <PencilRuler size={25} />
          </span>
          <span className="brand-name">{name}</span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {navigation.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              aria-current={active(href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            ref={searchToggle}
            type="button"
            className="icon-button"
            aria-label="Buka pencarian"
            aria-expanded={searchOpen}
            aria-controls="store-search"
            onClick={() => {
              search.current?.showModal();
              searchInput.current?.focus();
              setSearchOpen(true);
            }}
          >
            <Search size={21} />
          </button>
          <Link
            className="cart-link"
            href="/keranjang"
            prefetch={false}
            aria-label={`Keranjang, ${items.reduce((n, i) => n + i.quantity, 0)} barang`}
            aria-current={pathname === "/keranjang" ? "page" : undefined}
          >
            <ShoppingBag size={21} aria-hidden="true" />
            <b aria-hidden="true">{items.reduce((n, i) => n + i.quantity, 0)}</b>
          </Link>
          <MobileNavigation links={navigation} pathname={pathname} />
        </div>
      </div>
      <dialog
        id="store-search"
        ref={search}
        className="search-dialog"
        aria-labelledby="search-title"
        onCancel={closeSearch}
        onClose={() => {
          setSearchOpen(false);
          searchToggle.current?.focus();
        }}
      >
        <div className="modal-heading">
          <h2 id="search-title">Cari alat tulis</h2>
          <button
            className="icon-button"
            type="button"
            aria-label="Tutup pencarian"
            onClick={closeSearch}
          >
            <X />
          </button>
        </div>
        <form action="/produk" className="search" role="search" onSubmit={closeSearch}>
          <input
            ref={searchInput}
            type="search"
            name="q"
            aria-label="Cari alat tulis"
            placeholder="Cari pulpen, kertas, buku…"
          />
          <button type="submit" aria-label="Cari produk">
            <Search size={20} />
          </button>
        </form>
      </dialog>
    </header>
  );
}
export function DemoStrip() {
  return (
    <div className="demo-strip">
      DEMO INTERAKTIF <span>Data dan harga merupakan contoh.</span>
      <Link href="/admin/login" prefetch={false}>
        Lihat dashboard <ArrowRight size={13} />
      </Link>
    </div>
  );
}
export function PromoBanner({ promos, serverTime }: { promos: Promo[]; serverTime: string }) {
  const [now, setNow] = useState(new Date(serverTime));
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const p = promotionDisplay(promos, now);
  const diff = Math.max(0, p.until - +now);
  const parts = [
    Math.floor(diff / 3600000),
    Math.floor(diff / 60000) % 60,
    Math.floor(diff / 1000) % 60,
  ];
  return (
    <div className="promo-bar">
      <div className={`container promo-content${p.until > 0 ? " has-countdown" : ""}`}>
        <div className="promo-info">
          <Truck size={20} />
          <div>
            <strong>
              {p.active
                ? "Saatnya bebas ongkir. Tanpa minimum belanja!"
                : "Gratis ongkir untuk belanja mulai Rp50.000"}
            </strong>
            <small>
              Maks. 4 km rute jalan · Pembayaran dan jadwal antar mengikuti ketentuan toko.
            </small>
          </div>
        </div>
        {p.until > 0 && (
          <div
            className="countdown"
            aria-label={`${p.active ? "Berakhir" : "Dimulai"} ${dateTime(new Date(p.until).toISOString())}`}
          >
            <span>{p.active ? "Berakhir dalam" : "Promo berikutnya"}</span>
            <b aria-hidden="true">{parts.map((n) => String(n).padStart(2, "0")).join(" : ")}</b>
            <small>WIT · {p.name}</small>
          </div>
        )}
        <Link href="/kontak" prefetch={false}>
          Lihat ketentuan <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <h2 className="footer-brand">{settings.name}</h2>
          <p>Alat tulis, kebutuhan kerja, dan teman untuk setiap ide.</p>
          <span className="eyebrow">PAPUA · INDONESIA</span>
        </div>
        <div>
          <h3>Jelajahi</h3>
          <Link href="/produk">Katalog alat tulis</Link>
          <Link href="/layanan">Print & fotocopy</Link>
          <Link href="/kebutuhan-kantor-sekolah">Kantor & sekolah</Link>
        </div>
        <div>
          <h3>Kunjungi toko</h3>
          <p>{settings.address}</p>
          <p>{settings.hours}</p>
          <Link href="/kontak" prefetch={false}>
            Kontak & ketentuan
          </Link>
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} {settings.name}
        <span>Demo frontend · Seluruh harga dan stok adalah data contoh.</span>
      </div>
    </footer>
  );
}
export function Benefits() {
  return (
    <section className="container benefits">
      {[
        {
          Icon: PackageCheck,
          title: "Kebutuhan harian lengkap",
          text: "Dari satu pulpen hingga daftar kantor.",
        },
        { Icon: Printer, title: "Print & fotocopy", text: "Cek harga, konsultasikan melalui WA." },
        {
          Icon: Truck,
          title: "Pilihan antar yang mudah",
          text: "Antar terjadwal, GoSend, atau ambil.",
        },
      ].map(({ Icon, title, text }) => (
        <div key={title}>
          <Icon size={25} />
          <span>
            <strong>{title}</strong>
            <small>{text}</small>
          </span>
        </div>
      ))}
    </section>
  );
}
export function WaLink({
  settings,
  message,
  children,
}: {
  settings: Settings;
  message: string;
  children?: React.ReactNode;
}) {
  const [show, setShow] = useState(false);
  return (
    <>
      {settings.wa ? (
        <a
          className="button primary"
          href={`https://wa.me/${settings.wa}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          {children || "Hubungi melalui WhatsApp"} <ArrowRight size={16} />
        </a>
      ) : (
        <>
          <button type="button" className="button primary" onClick={() => setShow(true)}>
            {children || "Hubungi melalui WhatsApp"} <ArrowRight size={16} />
          </button>
          {show && (
            <div className="notice" role="status">
              <button
                className="icon-button"
                type="button"
                aria-label="Tutup informasi"
                onClick={() => setShow(false)}
              >
                <X size={16} />
              </button>
              Nomor WhatsApp toko belum diisi. Pemilik dapat mengaturnya di dashboard demo. Pesan:{" "}
              {message}
            </div>
          )}
        </>
      )}
    </>
  );
}
