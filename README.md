# Toko Alat Tulis — frontend demo

Frontend publik dan dashboard pemilik/staf berdasarkan [PRD](docs/PRD.md). Menggunakan Next.js App Router, React, TypeScript strict, CSS Modules untuk komponen dan custom properties pada stylesheet token bersama, dan adapter data demo server lokal. Tampilan biru tua/teal, Bahasa Indonesia, rupiah, dan WIT.

## Menjalankan

Gunakan Node.js sesuai `.nvmrc` (26.13.1 LTS), lalu:

```sh
npm ci
npm run dev
```

Buka [toko lokal](http://127.0.0.1:3000) atau [login demo](http://127.0.0.1:3000/admin/login). Halaman login menampilkan form email/kata sandi yang belum terhubung backend. Tekan **Coba dashboard demo**, lalu pilih Pemilik Demo atau Staf Demo; demo tidak memverifikasi kata sandi produksi. Server hanya mendengarkan loopback pada script bawaan.

Build dan preview produksi lokal:

```sh
npm run build
npm run start
```

## Isi demo

- 60 produk dalam 6 kategori, dengan varian, stok tersedia, dan foto lokal terkompresi.
- Pencarian/filter/sorting URL, pagination 24 produk, detail, keranjang browser, validasi ulang harga/stok, dan ringkasan WA.
- Harga jasa, panduan file kantor/sekolah, dan kontak/ketentuan pengiriman.
- Pengelolaan produk/foto/stok/rak, harga jasa, draft pesanan, tagihan PDF, diskon per baris, reservasi satu jam, pencatatan dana demo, pemenuhan, refund/retur, promo satu kali/mingguan, serta akun/pengaturan.
- Promo demo pertama aktif selama dua jam sejak seed dibuat; ini contoh, bukan jadwal penawaran toko sebenarnya.
- Data bersama tersimpan atomik pada `.runtime/demo.json` untuk satu proses server. Perubahan terlihat di storefront saat navigasi/refresh; tab browser yang sama diberi pemberitahuan perubahan. Dashboard memperbarui data secara berkala.
- Nomor rak dikeluarkan dari DTO publik, pesan pelanggan, dan PDF. PDF diberi tanda DEMO dan dibuat secara lazy hanya ketika diminta.

Nomor WA, alamat, jam buka, dan metode pembayaran awal merupakan placeholder. Isi melalui **Pengaturan** pada akun pemilik. Saat nomor WA belum diisi, demo menyediakan pratinjau/salin pesan tanpa membuka nomor fiktif. File pelanggan dilampirkan sendiri di aplikasi WhatsApp.

## Reset dan penyimpanan

Pemilik dapat menekan **Reset demo** pada toolbar dan mengonfirmasi. Data contoh diganti kembali; tidak menghapus source project. Foto unggahan merupakan file WebP dalam `.runtime/uploads/demo-*.webp` (disajikan melalui route `/media/` agar file baru tersedia pada build produksi) dan tetap disimpan setelah reset. Hapus file unggahan yang tidak dipakai saat melakukan pemeliharaan lokal. Jangan menyimpan data pribadi/keuangan sebenarnya pada demo.

Konfigurasi opsional mengikuti `.env.example`: `DEMO_DATA_FILE` mengubah lokasi JSON, `DEMO_MODE=false` menutup seluruh endpoint API demo. Halaman publik tetap dapat merender data contoh lokal. Sesi demo acak memakai cookie HttpOnly dan pemeriksaan peran server; sesi berakhir saat server di-restart. Akun demo pemilihan peran bukan autentikasi produksi. Jangan mengekspos mode demo sebagai toko operasional publik.

## Batas integrasi backend

Adapter JSON adalah infrastruktur demo satu proses. Ganti pembacaan/mutasi di `src/server` dengan database dan autentikasi produksi sebelum melayani transaksi nyata. Pertahankan tipe publik/admin serta layanan aturan pada `src/lib/domain.ts`.

Pembayaran hanya dicatat untuk simulasi, GoSend dipesan di luar aplikasi, dan WA tidak dikirim otomatis. Refund dicatat manual; pesanan yang direfund sebelum selesai ditahan untuk rekonsiliasi dan tidak boleh menjadi lunas kembali melalui pemeriksaan dana nol. Revisi tagihan menyimpan dana yang sudah diterima dan saldo tersisa. Persaingan edit produk menggunakan versi data untuk mencegah stok terbaru ditimpa formulir lama.

## Verifikasi

```sh
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run build
# Jalankan preview pada port 3000 dahulu:
npm run test:e2e
```

Untuk menguji bersamaan dengan preview lain, gunakan `QA_DIST_DIR=.next-qa DEMO_DATA_FILE=/tmp/stationary-qa.json npm run dev -- --port 3002`, lalu `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3002 npm run test:e2e`. Origin dan data QA mengikuti konfigurasi tersebut.

Pengujian E2E mengubah data demo (produk dan pesanan); gunakan lingkungan demo yang dapat direset, kemudian reset dari dashboard sebelum meninjau contoh awal. Browser Chromium bawaan Playwright atau `PLAYWRIGHT_CHROMIUM_EXECUTABLE` dapat dipakai. Firefox/WebKit dijalankan bila `TEST_CROSS_BROWSER=1`, setelah browser Playwright tersedia. Detail hasil aktual dicatat pada [laporan verifikasi](docs/VERIFICATION.md).

## Struktur

- `src/app`: routing publik/admin dan Route Handler demo.
- `src/features`: katalog, keranjang, pengelolaan, dan tagihan/PDF.
- `src/components`: komponen visual bersama dan dialog aksesibel.
- `src/lib`: tipe, aturan bisnis, format, dan adapter HTTP client.
- `src/server`: seed, storage atomik, validasi/perintah, dan pembatasan peran.
- `tests`: unit aturan, integrasi penyimpanan, dan E2E browser.

Sumber foto dan versi terpasang tersedia pada [catatan sumber](docs/SOURCES.md).
