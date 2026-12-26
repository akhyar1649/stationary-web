import Image from "next/image";
import { store } from "@/server/store";
import { WaLink } from "@/components/storefront";
export const metadata = { title: "Kebutuhan kantor & sekolah" };
export default async function Page() {
  const s = await store.read();
  return (
    <div className="container page-space">
      <section className="business-hero">
        <div>
          <span className="eyebrow">KANTOR & SEKOLAH</span>
          <h1>
            Daftar panjang.
            <br />
            <em>Urusan jadi ringan.</em>
          </h1>
          <p>
            Tak perlu memilih satu per satu. Kirim daftar kebutuhan Anda, kami bantu periksa barang
            dan siapkan penawarannya.
          </p>
          <WaLink
            settings={s.settings}
            message="Halo, saya ingin mengajukan daftar kebutuhan kantor/sekolah. Saya akan melampirkan file daftar barang melalui WhatsApp ini."
          >
            Kirim daftar melalui WA
          </WaLink>
        </div>
        <div className="business-image">
          <Image
            src="/images/office.webp"
            alt="Perlengkapan untuk kebutuhan kerja — foto demo"
            fill
            sizes="(max-width:767px) 100vw,50vw"
          />
        </div>
      </section>
      <section className="section">
        <h2>Tiga langkah sederhana.</h2>
        <div className="steps">
          {[
            [
              "01",
              "Siapkan daftar",
              "Tuliskan nama barang, spesifikasi, dan jumlah dalam file daftar kebutuhan.",
            ],
            [
              "02",
              "Lampirkan melalui WA",
              "Buka percakapan dan gunakan fitur lampiran WhatsApp untuk mengirim file Anda.",
            ],
            [
              "03",
              "Konfirmasi penawaran",
              "Admin memeriksa stok, menyepakati harga, dan mengirim tagihan sebelum pembayaran.",
            ],
          ].map(([n, t, d]) => (
            <article key={n}>
              <span>{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <p className="fine-print">
          File tidak diunggah ke website dan tidak terlampir otomatis. Pilihan pengambilan serta
          pengiriman mengikuti ketentuan toko.
        </p>
      </section>
    </div>
  );
}
