import Link from "next/link";
import { store } from "@/server/store";
import { queryCatalog } from "@/lib/domain";
import { ProductCard } from "@/features/catalog/product-card";
import { CatalogFilters } from "@/features/catalog/catalog-filters";
export const metadata = { title: "Katalog produk" };
export default async function Catalog({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const value = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  const q = {
    q: value("q"),
    category: value("category"),
    availability: value("availability"),
    sort: value("sort"),
    page: Number(value("page")) || 1,
  };
  const s = await store.read(),
    data = queryCatalog(s, q);
  const href = (page: number) =>
    "/produk?" +
    new URLSearchParams({
      ...Object.fromEntries(Object.entries(q).map(([k, v]) => [k, String(v)])),
      page: String(page),
    }).toString();
  return (
    <div className="container page-space">
      <div className="breadcrumb">
        <Link href="/">Beranda</Link> / Produk
      </div>
      <div className="section-heading">
        <div>
          <span className="eyebrow">PILIHAN UNTUK SETIAP KEBUTUHAN</span>
          <h1>Katalog alat tulis.</h1>
          <p className="muted">Perlengkapan sederhana untuk ide-ide luar biasa.</p>
        </div>
        <span className="result-count">{data.total} produk</span>
      </div>
      <CatalogFilters categories={s.categories} />
      {data.items.length ? (
        <div className="product-grid">
          {data.items.map((p, index) => (
            <ProductCard key={p.id} product={p} eager={index === 0} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Belum menemukan yang dicari.</h2>
          <p>Coba kata kunci atau kategori lain.</p>
          <Link href="/produk" className="button secondary">
            Lihat semua produk
          </Link>
        </div>
      )}
      <nav className="pagination" aria-label="Halaman katalog">
        <span>
          Halaman {data.page} dari {data.pages}
        </span>
        {data.page > 1 && <Link href={href(data.page - 1)}>← Sebelumnya</Link>}
        {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
          <Link key={n} href={href(n)} aria-current={n === data.page ? "page" : undefined}>
            {n}
          </Link>
        ))}
        {data.page < data.pages && <Link href={href(data.page + 1)}>Berikutnya →</Link>}
      </nav>
    </div>
  );
}
