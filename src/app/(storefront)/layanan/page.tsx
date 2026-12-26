import { Printer, ArrowDown } from "lucide-react";
import { store } from "@/server/store";
import { money } from "@/lib/domain";
import { WaLink } from "@/components/storefront";
export const metadata = { title: "Print & fotocopy" };
export default async function Page() {
  const s = await store.read();
  return (
    <div className="container page-space">
      <div className="editorial-intro">
        <span className="eyebrow">PRINT & FOTOCOPY</span>
        <h1>
          File Anda.
          <br />
          <em>Hasil yang siap digunakan.</em>
        </h1>
        <p>
          Dari tugas sekolah hingga dokumen kantor. Temukan harga di bawah, lalu bicarakan detail
          dan waktu pengerjaan bersama kami.
        </p>
        <Printer className="editorial-icon" size={100} />
      </div>
      <div className="section-heading">
        <h2>Daftar harga jasa</h2>
        <span className="muted">
          Harga contoh demo <ArrowDown size={14} />
        </span>
      </div>
      <div className="table-scroll" role="region" aria-label="Daftar harga jasa" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Layanan</th>
              <th>Spesifikasi</th>
              <th>Satuan</th>
              <th>Harga</th>
            </tr>
          </thead>
          <tbody>
            {s.services
              .filter((x) => x.published)
              .map((x) => (
                <tr key={x.id}>
                  <td>
                    <strong>{x.name}</strong>
                  </td>
                  <td>{x.spec}</td>
                  <td>Per {x.unit}</td>
                  <td>{money(x.price)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <section className="callout">
        <h2>Siap mencetak?</h2>
        <p>
          Kirim dokumen dan spesifikasi melalui WhatsApp. Harga final serta waktu selesai
          dikonfirmasi admin.
        </p>
        <WaLink
          settings={s.settings}
          message="Halo, saya ingin konsultasi print/fotocopy. Saya akan melampirkan dokumen dan spesifikasinya di sini."
        />
      </section>
    </div>
  );
}
