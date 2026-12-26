import Image from "next/image";
import styles from "./product-card.module.css";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicProduct } from "@/lib/types";
import { money } from "@/lib/domain";
export function ProductCard({
  product: p,
  eager = false,
}: {
  product: PublicProduct;
  eager?: boolean;
}) {
  const prices = p.skus.map((s) => s.price),
    stock = p.skus.reduce((n, s) => n + s.available, 0);
  const variants = p.skus.map((s) => s.label.trim()).filter(Boolean);
  return (
    <article className={`product-card ${styles.card}${!stock ? " " + styles.soldOut : ""}`}>
      <Link prefetch={false} href={"/produk/" + p.slug} className={`product-image ${styles.photo}`}>
        <Image
          src={p.image}
          alt={p.name + " — foto ilustratif demo"}
          fill
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          sizes="(max-width: 359px) 90vw, (max-width: 639px) 45vw, (max-width: 1023px) 30vw, 24vw"
        />
        {!stock && <span className="stock-badge">Stok habis</span>}
        <span className={styles.arrow}>
          <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className={`product-info ${styles.info}`}>
        <small>{p.category}</small>
        <Link prefetch={false} href={"/produk/" + p.slug}>
          <h3>{p.name}</h3>
        </Link>
        {variants.length > 0 && (
          <p className="product-variants" title={variants.join(", ")}>
            {variants.slice(0, 2).map((label, i) => (
              <span className="variant-name" key={i}>
                {label}
              </span>
            ))}
            {variants.length > 2 && (
              <span className="variant-more">+{variants.length - 2} lainnya</span>
            )}
          </p>
        )}
        <strong>
          {Math.min(...prices) !== Math.max(...prices) && <small>Mulai </small>}
          {money(Math.min(...prices))}
        </strong>
        <span className={stock ? "stock" : styles.soldOutText}>
          {stock
            ? `${stock} tersedia${p.skus.length > 1 ? " · " + p.skus.length + " varian" : ""}`
            : "Stok habis"}
        </span>
      </div>
    </article>
  );
}
