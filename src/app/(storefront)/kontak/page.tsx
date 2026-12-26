import { store } from "@/server/store";
import { WaLink } from "@/components/storefront";
import { MapPin, Truck, ShoppingBag, Clock } from "lucide-react";
export const metadata = { title: "Kontak & pengiriman" };
export default async function Page() {
  const s = await store.read();
  return (
    <div className="container page-space">
      <div className="editorial-intro">
        <span className="eyebrow">KAMI SIAP MEMBANTU</span>
        <h1>
          Dekat dengan
          <br />
          <em>kebutuhan Anda.</em>
        </h1>
        <p>Hubungi kami untuk ketersediaan barang, pengerjaan dokumen, atau bantuan pesanan.</p>
      </div>
      <section className="contact-grid">
        <div className="contact-card">
          <MapPin />
          <h2>Kunjungi toko</h2>
          <p>{s.settings.address}</p>
          {s.settings.mapUrl && (
            <a className="text-link" href={s.settings.mapUrl} target="_blank" rel="noreferrer">
              Buka peta →
            </a>
          )}
          <h3>
            <Clock size={17} /> Jam operasional
          </h3>
          <p>{s.settings.hours}</p>
          <p>Seluruh waktu menggunakan WIT.</p>
          <WaLink
            settings={s.settings}
            message="Halo, saya ingin bertanya mengenai produk atau layanan toko."
          />
        </div>
        <div className="delivery-rules">
          <h2>Pilih cara yang paling mudah.</h2>
          <article>
            <Truck />
            <div>
              <h3>Antar gratis terjadwal</h3>
              <p>
                Minimum Rp50.000 setelah diskon, untuk barang dan jasa. Maksimal 4 km berdasarkan
                rute jalan, diperiksa admin.
              </p>
              <p>
                Saat promo berlangsung, tanpa minimum belanja. Pembayaran penuh harus diterima
                selama periode promo.
              </p>
              <p>
                Dana diterima sebelum 15.00 WIT: antar 16.00–18.00 hari operasional yang sama. Pukul
                15.00 atau setelahnya: hari operasional berikutnya. Kesiapan dikonfirmasi admin.
              </p>
            </div>
          </article>
          <article>
            <ShoppingBag />
            <div>
              <h3>Ambil langsung di toko</h3>
              <p>Setelah lunas dan siap, gunakan nomor pesanan sebagai referensi saat mengambil.</p>
            </div>
          </article>
          <article>
            <MapPin />
            <div>
              <h3>Antar sekarang dengan GoSend</h3>
              <p>
                Admin memeriksa layanan dan tarif, lalu menambahkan biaya yang disepakati ke
                tagihan. Pemesanan dilakukan manual sesuai ketersediaan.
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
