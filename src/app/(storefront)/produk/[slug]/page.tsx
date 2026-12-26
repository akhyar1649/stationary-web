import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { store } from "@/server/store";
import { publicProduct, queryCatalog } from "@/lib/domain";
import { Purchase } from "@/features/catalog/purchase";
import { ProductCard } from "@/features/catalog/product-card";
export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await store.read();
  const p = s.products.find((p) => p.slug === slug && p.published);
  if (!p) notFound();
  return (
    <div className="container page-space">
      <div className="breadcrumb">
        <Link href="/produk">Katalog</Link> / {p.name}
      </div>
      <section className="product-detail">
        <div className="detail-image">
          <Image
            src={p.image}
            alt={p.name + " — foto demo"}
            fill
            sizes="(max-width:767px) 100vw, 50vw"
            preload
          />
          <span>Foto ilustratif · produk demo</span>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{p.category}</span>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <Purchase product={publicProduct(p, s.orders)} />
          <details className="shipping-details">
            <summary>Pengambilan & pengiriman</summary>
            <p>
              Ambil di toko, GoSend dengan biaya sesuai kesepakatan, atau antar gratis min. Rp50.000
              setelah diskon. Promo dapat menghapus minimum. Maks. 4 km rute jalan.
            </p>
            <Link href="/kontak">Ketentuan lengkap</Link>
          </details>
        </div>
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>Lengkapi kebutuhan Anda.</h2>
          <Link href="/produk">Lihat katalog →</Link>
        </div>
        <div className="product-grid">
          {queryCatalog(s, { category: p.category })
            .items.filter((x) => x.id !== p.id)
            .slice(0, 4)
            .map((x) => (
              <ProductCard key={x.id} product={x} />
            ))}
        </div>
      </section>
    </div>
  );
}
