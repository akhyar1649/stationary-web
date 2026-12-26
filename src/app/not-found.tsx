import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="empty">
      <span className="eyebrow">404</span>
      <h1>Halaman belum ditemukan.</h1>
      <p>Mari kembali mencari kebutuhan Anda.</p>
      <Link href="/produk" className="button primary">
        Kembali ke katalog
      </Link>
    </main>
  );
}
