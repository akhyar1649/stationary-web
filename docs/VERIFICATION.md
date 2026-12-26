# Verifikasi frontend demo

Pembaruan terakhir: **18 November 2026**. Hasil perbaikan UX ada di bagian pembaruan di bawah; hasil 17 November dipertahankan sebagai baseline.

Tanggal pemeriksaan: 17 November 2026. Acuan: [PRD](PRD.md) dan [catatan implementasi](decisions/FRONTEND-IMPLEMENTATION.md).

## Lingkungan dan versi

- Next.js 16.4.6, React/React DOM 19.3.1, TypeScript 7.0.2; versi stabil terbaru dikonfirmasi kembali melalui metadata registry npm saat verifikasi.
- Build, unit test, dan integration test berhasil dijalankan menggunakan Node.js 26.13.1 LTS sesuai `.nvmrc`. Runtime sementara disimpan di `/tmp`; Node.js global tidak diganti.
- Preview yang diuji menggunakan build produksi, satu proses server, loopback `127.0.0.1:3000`, dan data QA terpisah pada `/tmp/stationary-frontend-qa.json`.
- Pengujian browser dijalankan berurutan dengan satu worker. Data QA direset sebelum setiap skenario; data demo workspace tidak digunakan sebagai data pengujian akhir.

## Hasil pemeriksaan

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run lint` | Lulus, tidak ada koreksi otomatis |
| TypeScript strict | Lulus melalui typecheck dan build produksi |
| `npm test` | 15 pengujian lulus |
| `npm run test:integration` | 2 pengujian lulus |
| `npm run build` dengan Node.js 26.13.1 | Lulus, seluruh route publik/admin berhasil dibangun |
| E2E Chromium | 8 skenario lulus: 7 skenario utama dan 1 regresi prefetch |
| E2E Firefox | 8 skenario lulus: 7 skenario utama dan 1 regresi prefetch |
| WebKit | Belum dapat dijalankan: host tidak memiliki `libicu74` dan `libjpeg-turbo8` yang dibutuhkan browser Playwright |

Perintah E2E akhir menggunakan `TEST_CROSS_BROWSER=1`, `PLAYWRIGHT_BROWSERS_PATH=/tmp/stationary-browser-qa`, dan `npm run test:e2e -- --project=chromium --project=firefox`. Pengujian WebKit telah dicoba tetapi gagal saat peluncuran browser, sebelum aplikasi diuji; hasil tersebut tidak dinyatakan lulus.

## Cakupan perilaku yang diverifikasi

- Katalog 500 produk uji, halaman maksimal 24 produk, sorting konsisten, pencarian/filter dan hasil kosong.
- Varian, penambahan barang, persistensi keranjang setelah refresh, serta pratinjau WA saat nomor toko belum diisi.
- Perubahan produk melalui dashboard terlihat pada katalog publik; endpoint publik tidak mengirim nomor rak.
- Batas hak staf dan pemilik pada layanan demo server.
- Penerbitan tagihan, pencatatan dana, unduhan PDF demo, kesiapan dan pengambilan pesanan.
- Unggahan foto tersedia melalui route media dan optimasi gambar pada build produksi.
- Halaman publik tidak mengambil route admin atau keranjang sebelum navigasi; tautan dashboard tetap dapat dibuka. Hal ini diverifikasi melalui event permintaan browser dan laporan jaringan Lighthouse.
- Minimum Rp50.000 setelah diskon, batas rute 4 km, batas waktu 15.00 WIT, periode promo, jadwal mingguan lintas tengah malam, serta masa reservasi satu jam.
- Formulir produk lama tidak mengembalikan stok terjual; versi promo lama tidak memperpanjang periode historis.
- Pemeriksaan dana ulang mempertahankan waktu penerimaan sebenarnya, refund tidak berubah menjadi pesanan lunas tanpa dana, dan revisi menyimpan kredit/sisa pembayaran.
- Retur bertahap hanya menambah stok barang yang sebelumnya terjual; rekonsiliasi yang belum mengurangi stok tidak boleh menciptakan stok retur.
- Pembacaan awal menyimpan satu seed persisten; mutasi berurutan, pembatalan mutasi gagal, dan pembacaan ulang file diuji dengan direktori sementara.

## Responsivitas dan aksesibilitas

- Beranda diuji pada lebar 320, 375, 768, 1024, 1440, dan 1920 piksel.
- Tujuh halaman publik serta delapan halaman dashboard diuji pada lebar 375 dan 1440 piksel di Chromium dan Firefox.
- Tidak ditemukan overflow horizontal halaman atau `pageerror` pada skenario tersebut.
- Axe memeriksa halaman-halaman tersebut tanpa pelanggaran berlevel critical atau serious. Ini pemeriksaan otomatis, bukan klaim audit WCAG menyeluruh.
- Menu admin mobile yang tertutup tidak dapat difokuskan; menu terbuka menahan siklus Tab/Shift+Tab, mendukung Escape, dan mengembalikan fokus ke tombol pembuka.
- Wadah tabel dapat difokuskan, memiliki nama aksesibel, dan menampilkan indikator fokus agar dapat digulir dengan keyboard.
- Zoom browser 200%, pembaca layar pada perangkat sebenarnya, dan Safari/iOS tetap memerlukan pemeriksaan manual sebelum rilis operasional.

## Performa

Pengukuran Lighthouse mobile dilakukan pada build produksi menggunakan profil mobile standar, tiga kali berurutan per halaman setelah seluruh pengujian browser selesai. Browser/headless memakai Brave berbasis Chromium melalui `CHROME_PATH`. Cache optimasi gambar server sudah hangat; setiap audit membuka sesi Lighthouse baru.

| Halaman | Skor tiga pengukuran | Median skor | LCP median | CLS seluruh pengukuran | TBT median |
| --- | --- | --- | --- | --- | --- |
| Beranda | 93, 95, 94 | **94** | **2,385 detik** | **0** | 230 ms |
| Katalog 24 produk | 95, 95, 95 | **95** | **2,4996 detik** | **0** | 180 ms |

Target skor minimal 90 dan LCP maksimal 2,5 detik tercapai pada median laboratorium kedua halaman. LCP katalog berada dekat batas: rentang aktual 2,493–2,505 detik, sehingga hasil pada VPS dan koneksi pengguna tetap perlu dipantau. Tidak ada peringatan Lighthouse pada enam audit akhir tersebut.

Pengukuran berurutan sebelum optimasi menghasilkan median beranda 88. Laporan jaringan menunjukkan prefetch route admin dan keranjang dari header. Setelah prefetch tersebut dimatikan, permintaan awal untuk kedua route tidak terjadi dan median beranda naik menjadi 94. Navigasi tetap bekerja saat pelanggan menekan tautannya.

Pemeriksaan tambahan setelah direktori cache gambar optimasi dipindahkan keluar dari build menghasilkan skor beranda **93**, LCP **2,294 detik**, dan CLS **0**, tanpa peringatan Lighthouse. Ini memeriksa pembuatan turunan gambar pertama pada server lokal; pengukuran berulang pada tabel di atas memeriksa cache yang telah hangat. Kapasitas VPS produksi tetap memengaruhi biaya optimasi pertama.

Satu pengukuran awal yang berjalan bersamaan dengan pengujian browser menghasilkan skor 72, LCP 2,79 detik, dan CLS 0, disertai peringatan CPU host lambat. Pengukuran tersebut dicatat sebagai diagnostik beban bersama dan tidak digunakan sebagai median pengukuran berurutan.

INP pengguna nyata belum dapat diverifikasi karena aplikasi masih berupa demo lokal tanpa data trafik lapangan. Target PRD tetap INP maksimal 200 ms pada persentil ke-75 setelah data lapangan tersedia.

## Bukti visual

- [Beranda desktop](screenshots/home-desktop.png).
- [Preview beranda](screenshots/home-preview.png).
- [Katalog mobile](screenshots/catalog-mobile.png).
- [Dashboard desktop](screenshots/admin-desktop.png).
- [Dashboard mobile](screenshots/admin-mobile.png).

## Batas demo

Autentikasi produksi, PostgreSQL, pembayaran nyata, layanan kurir, backup VPS, dan deployment produksi belum menjadi bagian implementasi frontend ini. Data awal, akun, promo, serta PDF diberi konteks demo. Seluruh endpoint demo dapat ditutup menggunakan `DEMO_MODE=false`; penggantian adapter dan autentikasi produksi tetap wajib sebelum melayani transaksi sebenarnya.


## Pembaruan UX — 18 November 2026

Acuan: [klarifikasi PRD bagian 17](PRD.md) dan [catatan perbaikan](decisions/UX-IMPROVEMENTS.md). Dependency tetap; build menggunakan Node.js 26.13.1. Preview produksi QA memakai `127.0.0.1:3002`, `.next-qa`, dan `/tmp/stationary-ux-qa.json`.

| Pemeriksaan | Hasil |
| --- | --- |
| Lint, typecheck, build produksi | Lulus |
| Unit | 17 lulus |
| Integrasi storage | 2 lulus |
| Skenario inti E2E | 8 per browser, lulus di Chromium dan Firefox |
| Skenario UX E2E akhir | 8 per browser, seluruh 16 lulus |
| Regresi katalog/jaringan setelah optimasi | 4 per browser, seluruh 8 lulus |

Ada 51 pemeriksaan unik: 17 unit, 2 integrasi, dan 32 kombinasi skenario/browser. Pengujian katalog tambahan mengulang skenario yang sama setelah optimasi. Suite lengkap sempat menangkap masalah fokus dialog pada build produksi; setelah perbaikan fokus eksplisit, seluruh suite UX diulang dan lulus pada kedua browser.

Cakupan tambahan: penanda menu aktif sampai detail produk; navbar satu baris dan sticky pada enam lebar layar; pencarian ikon dengan fokus/Escape; varian bernama; filter otomatis, reset halaman, kombinasi cepat, refresh, dan navigasi kembali saat debounce; notifikasi simpan dan refresh gagal; filter rak gabungan; data baru paling atas setelah refresh; login utama dan demo terpisah; sesi unggahan kedaluwarsa; serta respons admin lama yang terlambat.

Pemeriksaan visual produksi dan Axe pada tujuh halaman publik serta delapan halaman admin di mobile/desktop lulus tanpa overflow atau pelanggaran critical/serious. Hover footer dan fokus ditentukan oleh stylesheet desain yang sama. Safari/WebKit, pembaca layar perangkat nyata, zoom browser 200% manual, serta INP lapangan tetap mengikuti batas pemeriksaan sebelumnya; tidak dinyatakan sudah diverifikasi.

Autentikasi email/kata sandi masih pekerjaan backend, dicatat eksplisit pada PRD 17.2. Tombol Masuk utama dinonaktifkan dengan keterangan, sedangkan pemilih akun contoh hanya muncul melalui Coba dashboard demo. Respons 401 dari data, mutasi, maupun unggahan menghapus tampilan admin dan mengarahkan ke login. Error jaringan/500 mempertahankan konteks dan tidak dianggap logout.


### Performa setelah perbaikan UX

Pengukuran mobile standar pada build produksi, berurutan tanpa E2E berjalan. Beranda diukur sekali: skor **92**, LCP **2,402 detik**, CLS **0**, tanpa peringatan Lighthouse. Katalog sesudah optimasi diukur tiga kali:

| Run | Skor | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| 1 | 88 | 2,610 dtk | 0 | 379 ms |
| 2 | 90 | 2,599 dtk | 0 | 304 ms |
| 3 | 90 | 2,599 dtk | 0 | 315 ms |

Median katalog **90**, LCP **2,599 detik**, CLS **0**. Target skor 90 tercapai pada median; target LCP maksimal 2,5 detik **belum tercapai** pada pengukuran iterasi ini. Target PRD tetap berlaku dan tidak diturunkan. Trace menunjukkan TTFB lokal sekitar 31 ms dan penundaan render/main thread browser; ini catatan optimasi frontend lanjutan, bukan bukti masalah backend. Perlu profiling lanjutan sebelum mengklaim seluruh target performa PRD terpenuhi.

Gambar pertama katalog diprioritaskan; gambar lain tetap lazy. Pemanggilan detail produk sebelum navigasi telah dihilangkan dan diuji. Percobaan decode sinkron tidak memberi perbaikan, sehingga decoding default dipertahankan.

Bukti tambahan: [katalog aktif](screenshots/catalog-active.png), [navbar saat scroll](screenshots/catalog-sticky.png), [login utama](screenshots/login-preview.png).

## Penyempurnaan storefront — revisi 1.2

Tanggal: 18 November 2026. Seluruh perubahan pada iterasi ini merupakan frontend; kontrak backend tidak berubah. Penanda stok habis memakai grayscale dan overlay 40%, filter mobile memakai popover nonmodal, menu hamburger memakai dialog kaca layar penuh, dan countdown laptop memakai grid tiga area. Dependency tetap mengikuti versi yang sudah dikunci.

Pemeriksaan menggunakan build produksi Node.js 26.13.1, port QA 3004 dan data `/tmp/stationary-polish-qa.json`. Lint, typecheck, 17 unit test, 2 integration test, dan build produksi lulus.

Enam skenario tambahan memeriksa dropdown dengan pilihan otomatis/Escape/klik luar/scroll, menu layar penuh dan scroll lock/fokus, kartu habis yang tetap membuka detail, proporsi pencarian dan countdown, promo tanpa jadwal/jadwal berikutnya/durasi tiga digit, serta produk yang sebagian variannya masih tersedia. Ukuran yang diperiksa: 320, 375, 768, 1024, 1280, 1366, 1440, dan 1920 px, landscape 667×320, serta viewport efektif 720×450 sebagai simulasi reflow 200% dari 1440×900. Zoom toolbar browser pada perangkat fisik tetap belum diklaim terverifikasi.

Axe juga memeriksa menu modal dan dropdown saat terbuka. Blur diterapkan pada backdrop dialog hanya ketika terbuka; browser yang tidak mendukungnya menggunakan latar solid. Screenshot produksi telah diperiksa secara visual.

- [Menu kaca layar penuh](screenshots/navigation-fullscreen-mobile.png).
- [Dropdown filter mobile](screenshots/filter-dropdown-mobile.png).
- [Kartu stok habis](screenshots/catalog-sold-out.png).
- [Pencarian dan countdown laptop](screenshots/catalog-laptop.png).

Hasil akhir: **22/22 Chromium** dan **22/22 Firefox** lulus pada proses terpisah. Total **63 pemeriksaan** (17 unit, 2 integrasi, 44 E2E), termasuk alur keranjang, pesanan/PDF, dan dashboard sebelumnya. Tidak ditemukan overflow halaman, pageerror, atau pelanggaran Axe critical/serious pada skenario yang diperiksa. Proses gabungan sebelumnya dihentikan lingkungan, sehingga hasil akhir menggunakan dua proses browser yang selesai dengan exit code 0.


Pengukuran Lighthouse mobile revisi 1.2 dilakukan sekali per halaman, berurutan setelah E2E selesai dan data QA direset:

| Halaman | Skor | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| Beranda | 92 | 2,472 dtk | 0 | 285 ms |
| Katalog | 91 | 2,648 dtk | 0 | 273 ms |

Tidak ada peringatan Lighthouse. Skor memenuhi batas 90 pada kedua audit tunggal; LCP katalog masih di atas target 2,5 detik dan tetap merupakan tindak lanjut frontend. Hasil tunggal ini tidak menggantikan median baseline revisi sebelumnya atau membuktikan INP lapangan. Target PRD tidak diturunkan. Tidak ada gambar atau dependency baru pada perubahan UI ini; blur hanya aktif ketika menu terbuka.
