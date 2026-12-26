import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Printer, Building2 } from "lucide-react";
import { store } from "@/server/store";
import { queryCatalog } from "@/lib/domain";
import { ProductCard } from "@/features/catalog/product-card";
import { Benefits } from "@/components/storefront";
export default async function Home() {
  const s = await store.read();
  const products = queryCatalog(s, {}).items.slice(0, 8);
  return (
    <>
      <section className="container hero">
        <div className="hero-copy">
          <span className="eyebrow">RUANG UNTUK SETIAP IDE</span>
          <h1>
            Hal besar dimulai
            <br />
            dari <em>hal sederhana.</em>
          </h1>
          <p>
            Lengkapi meja kerja, isi tas sekolah, dan wujudkan ide Anda. Semua kebutuhan alat tulis
            ada di sini.
          </p>
          <Link className="button primary" href="/produk">
            Jelajahi koleksi <ArrowRight size={17} />
          </Link>
          <div className="hero-note">
            <span>01 —</span> Pilih barang. Kirim lewat WA. Kami siapkan.
          </div>
        </div>
        <div className="hero-photo">
          <Image
            src="/images/hero.webp"
            alt="Koleksi buku dan alat tulis untuk belajar dan bekerja"
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            preload
          />
          <div className="photo-caption">
            <span>
              Perlengkapan pilihan.
              <br />
              <strong>Untuk keseharian yang berarti.</strong>
            </span>
            <ArrowUpRight size={27} />
          </div>
          <span className="photo-index">THE EVERYDAY ESSENTIALS</span>
        </div>
      </section>
      <Benefits />
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TEMUKAN KEBUTUHAN ANDA</span>
            <h2>Mulai dari kategori.</h2>
          </div>
          <Link href="/produk">
            Lihat semua <ArrowRight size={16} />
          </Link>
        </div>
        <div className="category-grid">
          {s.categories.map((c, i) => (
            <Link key={c} href={"/produk?category=" + encodeURIComponent(c)}>
              <span className="category-number">0{i + 1}</span>
              <strong>{c}</strong>
              <ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PILIHAN UNTUK HARI INI</span>
            <h2>Kecil bentuknya. Besar gunanya.</h2>
          </div>
          <Link href="/produk">
            Semua produk <ArrowRight size={16} />
          </Link>
        </div>
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
      <section className="container service-panels section">
        <Link href="/layanan">
          <Printer size={30} />
          <span className="eyebrow">PRINT & FOTOCOPY</span>
          <h2>
            Dari file menjadi
            <br />
            siap pakai.
          </h2>
          <p>Cek daftar harga dan konsultasikan kebutuhan cetak Anda.</p>
          <strong>
            Lihat harga jasa <ArrowRight size={17} />
          </strong>
        </Link>
        <Link href="/kebutuhan-kantor-sekolah">
          <Building2 size={30} />
          <span className="eyebrow">UNTUK KANTOR & SEKOLAH</span>
          <h2>
            Punya daftar panjang?
            <br />
            Kami bantu lengkapi.
          </h2>
          <p>Kirim file daftar kebutuhan melalui WA. Kami susun penawarannya.</p>
          <strong>
            Konsultasikan kebutuhan <ArrowRight size={17} />
          </strong>
        </Link>
      </section>
    </>
  );
}
