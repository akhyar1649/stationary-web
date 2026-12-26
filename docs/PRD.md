# PRD — Website Penjualan Alat Tulis, Print, dan Fotocopy

| Informasi | Nilai |
| --- | --- |
| Versi produk | V1 |
| Versi dokumen | 1.3 |
| Tanggal | 18 November 2026 |
| Status | Acuan kebutuhan berdasarkan keputusan yang telah disepakati |
| Nama toko | `[NAMA_TOKO]` |
| Pasar awal | Papua |
| Bahasa dan mata uang | Bahasa Indonesia dan rupiah (IDR) |
| Zona waktu operasional | WIT — `Asia/Jayapura` |
| Kapasitas katalog awal | Hingga 500 produk induk, dengan varian opsional |

Dokumen ini menjelaskan kebutuhan website dan menjadi acuan desain, implementasi, pengujian, serta peluncuran. Nomor kebutuhan digunakan untuk menelusuri kesesuaian implementasi dan pengujian. Data dalam tanda kurung siku merupakan isian pemilik sebelum peluncuran, bukan data toko yang sebenarnya.

## 1. Ringkasan produk

Website membantu pelanggan menemukan alat tulis, memilih varian dan jumlah barang, lalu mengirim ringkasan keranjang melalui WhatsApp. Kebutuhan kantor atau sekolah dapat diajukan dalam bentuk file yang dilampirkan langsung di WhatsApp. Halaman print dan fotocopy menyediakan daftar harga dan tombol menuju WhatsApp.

Pemilik dan staf mengelola katalog, stok, harga jasa, pesanan dari WA, tagihan PDF, pembayaran terverifikasi, dan pemenuhan melalui dashboard. Website tidak membuat pesanan hanya karena pelanggan membuka WhatsApp. Admin mencatat pesanan setelah memperoleh kesepakatan melalui WA.

Tersedia pengambilan di toko, antar gratis terjadwal, dan GoSend yang dipesan manual oleh admin. Antar gratis reguler membutuhkan belanja minimal **Rp50.000 setelah diskon**. Pada periode promo, minimum belanja tersebut dihapus. Keduanya tetap dibatasi **jarak rute jalan maksimal 4 km dari toko**.

## 2. Tujuan, pengguna, dan ukuran keberhasilan

### 2.1 Tujuan

1. Memudahkan pelanggan menemukan barang dan mengetahui harga, varian, serta jumlah stok tersedia.
2. Mempermudah pemesanan perorangan maupun kebutuhan kantor/sekolah melalui WA.
3. Menyediakan informasi harga print/fotocopy dan ketentuan pengiriman yang jelas.
4. Membantu staf menemukan barang melalui nomor rak internal serta menjaga konsistensi stok dan tagihan.
5. Menghasilkan website yang responsif dan tetap ringan walaupun memiliki banyak foto produk.
6. Menyediakan struktur proyek yang teratur dan menggunakan teknologi stabil yang didukung.

### 2.2 Pengguna

| Pengguna | Kebutuhan utama | Hasil yang diharapkan |
| --- | --- | --- |
| Pembeli perorangan | Memilih alat tulis dan jumlahnya | Ringkasan pesanan siap dikirim melalui WA |
| Pengelola kantor/sekolah | Mengajukan daftar kebutuhan dalam file | Penawaran dan konfirmasi kebutuhan dilayani melalui WA |
| Pelanggan print/fotocopy | Melihat harga dan menghubungi toko | Mendapatkan kesepakatan harga, dokumen, serta waktu pengerjaan melalui WA |
| Staf | Mengelola katalog, stok, pesanan, dan pengiriman | Barang mudah ditemukan, tagihan akurat, proses pesanan dapat ditelusuri |
| Pemilik | Mengelola operasional, akun, dan promo | Memiliki kendali pengaturan dan riwayat perubahan |

### 2.3 Keberhasilan V1

- Pelanggan dapat menyelesaikan alur katalog → keranjang → WA pada perangkat mobile dan desktop.
- Pelanggan dapat memahami perbedaan ongkir gratis reguler dan promo beserta batas jaraknya.
- Admin dapat membuat pesanan barang, jasa, atau campuran, menghasilkan PDF, dan mencatat pemenuhannya.
- Reservasi, kedaluwarsa, pembayaran, pembatalan, dan pengembalian stok tidak menyebabkan stok negatif atau diproses dua kali.
- Nomor rak dan data pelanggan tidak bocor melalui halaman maupun respons publik.
- Target performa dan aksesibilitas pada bagian 12 terpenuhi melalui pengujian yang tercatat.

## 3. Cakupan V1 dan batas produk

### 3.1 Termasuk V1

- Website publik tanpa akun pelanggan: beranda, katalog, detail produk, keranjang, harga jasa, kebutuhan kantor/sekolah, dan kontak toko.
- Pencarian, filter, sorting, dan pagination pada katalog.
- Dashboard pemilik/staf, varian, stok per barang yang dijual, nomor rak internal, dan harga jasa.
- Pesanan yang dimasukkan admin dari WA, tagihan PDF, diskon per baris, reservasi satu jam, verifikasi pembayaran, serta pemenuhan.
- Antar gratis reguler dan promo, pengambilan bernomor, serta pencatatan ongkos GoSend manual.
- Jadwal promo satu kali dan mingguan berulang, informasi publik, serta hitung mundur.
- Pencatatan refund/retur manual per kasus, riwayat aktivitas, backup, dan pemantauan operasional.

### 3.2 Di luar V1

- Akun pelanggan, alamat tersimpan, dan portal pelacakan atau riwayat pesanan pelanggan.
- Checkout atau payment gateway, DP, cicilan, COD, dan verifikasi pembayaran otomatis.
- Unggah file pelanggan melalui website, pembacaan otomatis daftar kebutuhan, dan penyimpanan dokumen print milik pelanggan.
- Kalkulator harga print/fotocopy dan penjadwalan pengerjaan mandiri oleh pelanggan.
- Pengiriman pesan, PDF, atau pengingat WA otomatis dan sinkronisasi percakapan WA.
- Integrasi API GoSend, pemesanan kurir otomatis, dan penghitungan jarak/ongkir otomatis.
- Integrasi POS/akuntansi, inventaris bahan baku print, serta pengiriman ekspedisi tambahan.

Fokus pasar Papua tidak berarti website memblokir pengunjung dari wilayah lain. Ketersediaan pemenuhan mengikuti metode yang disepakati dalam PRD; jangan mengasumsikan GoSend tersedia untuk semua alamat.

## 4. Halaman dan navigasi

| Halaman | Rute | Isi dan tindakan utama |
| --- | --- | --- |
| Beranda | `/` | Identitas toko, akses katalog/jasa, ketentuan antar, promo aktif/berikutnya, dan CTA WA |
| Katalog | `/produk` | Pencarian, filter, sorting, grid produk, jumlah hasil, dan pagination |
| Detail produk | `/produk/[slug]` | Foto, deskripsi, pilihan varian, harga, jumlah stok tersedia, jumlah beli, dan tambah ke keranjang |
| Keranjang | `/keranjang` | Barang terpilih, jumlah, subtotal estimasi, informasi ongkir/promo, dan kirim ringkasan ke WA |
| Print dan fotocopy | `/layanan` | Daftar spesifikasi dan harga jasa serta CTA WA |
| Kebutuhan kantor/sekolah | `/kebutuhan-kantor-sekolah` | Panduan singkat menyiapkan daftar kebutuhan dan melampirkan file di WA |
| Kontak toko | `/kontak` | Alamat, tautan peta, jam operasional, nomor WA, dan ketentuan pemenuhan |
| Login admin | `/admin/login` | Login akun pengelola |
| Dashboard | `/admin` | Navigasi katalog, stok, jasa, pesanan, dan menu sesuai hak akses |

Navigasi publik menyediakan akses keranjang dan kontak WA yang mudah ditemukan. Halaman memiliki keadaan loading, kosong, gagal, dan tidak ditemukan yang jelas. Tombol WA menyebutkan tujuan tindakannya; pelanggan tetap perlu mengirim pesan dari WhatsApp.

## 5. Alur pengguna

### 5.1 Pembelian alat tulis

1. Pelanggan mencari atau menelusuri katalog, lalu memilih produk, varian, dan jumlah.
2. Pelanggan meninjau keranjang serta informasi harga dan pengiriman.
3. Server memeriksa ulang harga, status publikasi, dan stok; perubahan ditampilkan untuk ditinjau pelanggan.
4. Pelanggan membuka WA dengan ringkasan keranjang yang telah disetujui dan mengirim pesannya.
5. Admin mengonfirmasi barang, alamat bila diperlukan, metode pemenuhan, dan harga melalui WA.
6. Admin membuat draft, menerbitkan tagihan PDF, lalu mengirim PDF melalui WA.
7. Pelanggan membayar penuh; admin memverifikasi dana, mencatat waktunya, dan menyiapkan pesanan.
8. Admin menyerahkan atau mengirim pesanan dan memperbarui statusnya.

### 5.2 Kebutuhan kantor/sekolah dan jasa

Pelanggan membuka CTA WA, mengirim daftar kebutuhan atau dokumen melalui WA, lalu membahas spesifikasi, ketersediaan, harga, dan waktu kesiapan dengan admin. Admin memasukkan kesepakatan tersebut ke pesanan. Pesanan yang berasal dari file tidak otomatis dibuat atau dibaca oleh website.

### 5.3 Ringkasan proses internal

```mermaid
flowchart TD
    A[Kesepakatan melalui WA] --> B[Draft pesanan]
    B --> C[Terbitkan tagihan PDF]
    C --> D[Reservasi stok selama 1 jam]
    D --> E{Pembayaran diverifikasi}
    E -->|Memenuhi syarat dan stok| F[Lunas dan disiapkan]
    E -->|Perlu pemeriksaan ulang| G[Rekonsiliasi melalui WA]
    D -->|Kedaluwarsa atau dibatalkan| H[Lepaskan reservasi]
    H -->|Dana kemudian ditemukan| G
    G -->|Diselesaikan admin| F
    F --> I[Siap diambil atau dikirim]
    I --> J[Selesai]
```

## 6. Kebutuhan katalog, keranjang, dan WA

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| CAT-01 | Produk dan varian | Produk dapat dibuat tanpa varian atau dengan beberapa varian; setiap pilihan yang dijual mempunyai identitas unik, harga, stok fisik, dan nomor rak. |
| CAT-02 | Data produk | Nama wajib diisi; produk yang dipublikasikan memiliki harga, kategori, dan foto yang layak. Deskripsi serta nama varian ditampilkan bila tersedia. |
| CAT-03 | Stok publik | Jumlah tersedia ditampilkan per varian; barang dengan stok nol tetap dapat dikenali sebagai habis dan tidak dapat ditambahkan dengan jumlah positif. |
| CAT-04 | Privasi nomor rak | Nomor rak hanya tampil bagi pengelola berwenang, tidak pada katalog, detail, payload publik, pesan pelanggan, atau PDF pelanggan. |
| CAT-05 | Pencarian dan filter | Pencarian berdasarkan nama produk; filter kategori dan ketersediaan dapat digunakan bersama. Kategori, ketersediaan, dan sorting langsung diterapkan tanpa tombol Terapkan. Pencarian diterapkan setelah jeda 350 ms atau Enter. Produk dianggap tersedia bila minimal satu pilihan yang dipublikasikan memiliki stok tersedia. |
| CAT-06 | Sorting | Tersedia terbaru sebagai default, harga naik/turun, dan nama A–Z. Produk bervarian menggunakan harga terendah yang ditampilkan sebagai dasar sorting harga. ID unik menjadi pembeda untuk nilai urut yang sama. |
| CAT-07 | Pagination | Maksimal 24 produk per halaman, jumlah hasil dan halaman jelas, serta navigasi sebelumnya/berikutnya dan nomor halaman dapat digunakan. Dataset tetap tidak menghasilkan produk ganda atau terlewat antarhalaman. |
| CAT-08 | URL katalog | Parameter `q`, `category`, `availability`, `sort`, dan `page` mencerminkan keadaan katalog. Perubahan pencarian/filter/sort mereset halaman ke 1; refresh dan tombol kembali mempertahankan konteks URL. |
| CAT-09 | Detail dan galeri | Foto memiliki teks alternatif, rasio yang stabil, dan fallback saat gagal. Harga sesuai varian yang dipilih; sebelum dipilih, harga produk bervarian dapat ditampilkan sebagai rentang. |
| CART-01 | Keranjang lokal | Identitas pilihan dan jumlah tersimpan pada browser yang sama. Tidak membuat akun, pesanan server, atau reservasi stok. |
| CART-02 | Validasi jumlah | Jumlah alat tulis berupa bilangan bulat positif dan tidak melebihi stok terbaru. Pelanggan dapat mengubah jumlah atau menghapus barang. |
| CART-03 | Data berubah | Sebelum handoff WA, server menghitung ulang harga dan ketersediaan; barang dihapus dari publikasi, stok kurang, atau harga berubah ditunjukkan dan memerlukan tinjauan pelanggan. |
| CART-04 | Estimasi | Subtotal keranjang diberi label estimasi. Diskon kesepakatan dan ongkos GoSend yang belum dikonfirmasi tidak dianggap telah dihitung. |
| WA-01 | Ringkasan keranjang | Pesan siap kirim memuat nama/identitas barang, varian, jumlah, dan estimasi subtotal. Harga/stok final dikonfirmasi admin. |
| WA-02 | Handoff andal | Nomor tujuan berasal dari konfigurasi toko dan pesan di-encode dengan benar. Bila percakapan gagal dibuka atau ringkasan terlalu panjang, pelanggan dapat menyalin ringkasan dan nomor WA tanpa kehilangan keranjang. |
| WA-03 | Pengajuan file | Halaman kantor/sekolah mengarahkan pelanggan melampirkan file langsung di WhatsApp; tidak memberikan kesan file akan terlampir otomatis. |
| SVC-01 | Harga jasa publik | Admin dapat mengelola nama layanan, spesifikasi, satuan, harga, dan status tampil. Pelanggan melihat daftar harga dan CTA WA tanpa formulir unggah/checkout jasa. |
| SVC-02 | Penawaran jasa | Pekerjaan khusus dapat ditulis admin sebagai baris jasa sesuai kesepakatan WA; daftar harga tidak menjanjikan waktu selesai otomatis. |

## 7. Dashboard, pesanan, dan tagihan

### 7.1 Hak akses

| Tindakan | Pemilik | Staf |
| --- | --- | --- |
| Mengelola produk, varian, foto, kategori, harga jasa | Ya | Ya |
| Melihat nomor rak dan menyesuaikan stok dengan alasan | Ya | Ya |
| Mengelola draft, tagihan, diskon, pembayaran, dan pemenuhan | Ya | Ya |
| Melihat aturan toko dan jadwal promo untuk melayani pelanggan | Ya | Ya |
| Mencatat keputusan refund/retur dan pengembalian stok terkait | Ya | Tidak |
| Mengelola akun, peran, dan pengaturan toko | Ya | Tidak |
| Membuat, mengubah, menonaktifkan jadwal promo | Ya | Tidak |

Pendaftaran akun publik dinonaktifkan. Pemilik menyediakan akun staf; penonaktifan akun menghentikan akses sesi terkait. Semua pemeriksaan izin wajib dilakukan di server.

### 7.2 Kebutuhan operasional

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| ADM-01 | Login dan akun | Hanya akun aktif yang dapat login; pengguna tanpa sesi tidak dapat mengakses data dashboard atau PDF. |
| ADM-02 | Katalog internal | Admin dapat mencari barang berdasarkan nama, varian, identitas barang, dan nomor rak; stok dan lokasi rak terlihat jelas. Inventaris dapat difilter berdasarkan awalan huruf rak, dinormalisasi tanpa membedakan huruf besar/kecil, dan digabungkan dengan pencarian. |
| ADM-03 | Penyesuaian stok | Penambahan/koreksi stok mencatat jumlah, alasan, pelaku, dan waktu; koreksi tidak boleh menjadikan stok fisik lebih kecil daripada reservasi aktif yang belum diselesaikan. |
| ADM-04 | Riwayat | Perubahan harga/stok, penerbitan/revisi tagihan, pembayaran, refund, status pemenuhan, dan promo dapat ditelusuri ke pelaku dan waktu. |
| ORD-01 | Draft manual | Admin membuat pesanan dari WA dengan nama/kontak pelanggan, baris barang/jasa, metode pemenuhan, catatan, dan alamat bila perlu. Draft belum menahan stok. |
| ORD-02 | Data baris | Barang merujuk pilihan/SKU yang dijual; jasa mempunyai uraian, satuan, jumlah, dan harga satuan. Total menggabungkan barang dan jasa. |
| ORD-03 | Penerbitan | Tagihan hanya diterbitkan setelah data dan ketersediaan tervalidasi; nomor tagihan unik dan stok ditahan secara atomik. Kegagalan stok tidak menerbitkan tagihan sebagian. |
| ORD-04 | Reservasi | Berlaku 1 jam dari waktu penerbitan, terlepas dari waktu PDF diunduh/dikirim. Batas waktu tercantum pada dashboard dan PDF. |
| ORD-05 | Verifikasi dana | Admin mencatat nominal, metode/referensi, waktu dana diterima, dan bukti pemeriksaan berupa catatan. Sistem juga menyimpan waktu verifikasi dan pelakunya. |
| ORD-06 | Penerimaan pembayaran | Status lunas diberikan setelah pembayaran penuh dan syarat stok/pemenuhan valid. Pencatatan ulang tidak menggandakan penjualan atau pengurangan stok. |
| ORD-07 | Pemenuhan | Admin hanya melanjutkan pengiriman/penyerahan setelah lunas, barang siap, dan metode pemenuhan terkonfirmasi. |
| ORD-08 | Pengambilan | Nomor pesanan menjadi nomor referensi pengambilan yang unik. Admin memeriksa status siap dan lunas sebelum menandai telah diambil. |
| ORD-09 | Refund/retur | Pemilik mencatat hasil kesepakatan WA, nominal refund manual, alasan, dan jumlah layak jual per SKU. Nominal maksimal adalah dana terverifikasi yang diterima untuk pesanan dikurangi refund sebelumnya. Satu refund dapat mencakup beberapa SKU atau tidak memiliki retur. Stok bertambah hanya untuk barang yang sebelumnya dikurangi dari stok dan benar-benar kembali layak jual, paling banyak sebesar jumlah terjual dikurangi jumlah yang sudah diretur. |
| INV-01 | PDF | Memuat identitas toko, nomor dan waktu terbit, pelanggan, rincian barang/jasa, diskon, ongkir, total, instruksi pembayaran, tenggat, dan ketentuan pemenuhan terkait. |
| INV-02 | Harga tetap | PDF berasal dari snapshot tagihan; perubahan nama/harga katalog atau jadwal promo tidak diam-diam mengubah dokumen yang telah diterbitkan. |
| INV-03 | Revisi | Revisi menyimpan hubungan dengan versi sebelumnya, alasan, pelaku, serta perubahan total/syarat. Pembayaran yang sudah tercatat tidak ditimpa atau dihapus. |
| INV-04 | Pengiriman PDF | PDF diunduh oleh admin berwenang dan dikirim manual melalui WA; tidak tersedia pada URL publik tanpa otorisasi. |
| INV-05 | Cap pembayaran | Unduhan tagihan yang sudah lunas terverifikasi menampilkan cap LUNAS diagonal dari kiri bawah ke kanan atas pada setiap halaman. Jika ada refund, gunakan REFUND SEBAGIAN atau REFUND PENUH sesuai proporsi dana yang sudah dikembalikan. Tampilkan dana yang diterima dan nominal refund saat pengunduhan, tanpa mengubah nilai snapshot tagihan atau menagih kembali nominal yang direfund. |

### 7.3 Perhitungan tagihan

```text
nilai_dasar_baris = jumlah × harga_satuan
diskon_baris = nominal_rupiah ATAU persentase × nilai_dasar_baris
nilai_bersih_baris = nilai_dasar_baris − diskon_baris
subtotal_bersih = jumlah seluruh nilai_bersih_baris barang dan jasa
total_tagihan = subtotal_bersih + ongkir_yang_disepakati
```

- Satu baris memilih salah satu jenis diskon: rupiah atau persen. Tidak ada diskon tambahan untuk keseluruhan tagihan.
- Diskon nominal berlaku terhadap total baris. Persentase berada pada rentang 0–100; potongan tidak boleh negatif atau melebihi nilai dasar baris.
- Nilai uang dihitung secara deterministik dengan integer/decimal, bukan aritmetika floating-point yang menghasilkan selisih total. Ketentuan teknis V1: potongan persen dibulatkan ke rupiah terdekat, nilai setengah dibulatkan ke atas, sebelum menjumlahkan baris.
- PDF menampilkan harga dasar, jenis/nilai potongan, dan nilai bersih yang konsisten dengan perhitungan server.
- Harga merupakan harga final; tidak ada penambahan atau tampilan pajak terpisah.
- Ambil di toko dan antar gratis yang memenuhi syarat memiliki ongkir Rp0. Ongkir GoSend merupakan nominal yang disepakati admin dan pelanggan.

### 7.4 Status dan konsistensi stok

| Status proses | Arti | Dampak pada stok |
| --- | --- | --- |
| Draft | Pesanan sedang disusun | Tidak menahan stok |
| Menunggu pembayaran | Tagihan terbit dan belum melewati tenggat | Menahan stok barang selama satu jam |
| Kedaluwarsa | Tenggat tercapai tanpa penyelesaian pembayaran | Reservasi dilepas |
| Dibatalkan sebelum lunas | Pesanan tidak dilanjutkan | Reservasi dilepas jika masih aktif |
| Perlu rekonsiliasi | Dana ditemukan tetapi stok, total, atau pemenuhan perlu diselesaikan | Tidak boleh mengurangi stok hingga negatif atau langsung memulai pengiriman |
| Lunas / disiapkan | Dana penuh dan pesanan dapat diterima | Stok fisik dikurangi sekali, reservasi terkait ditutup |
| Siap diambil / siap dikirim | Barang/jasa selesai disiapkan | Tidak ada pengurangan tambahan |
| Dikirim / selesai | Pemenuhan berlangsung / telah selesai | Tidak ada pengurangan tambahan |
| Refund/retur tercatat | Penyelesaian manual oleh pemilik | Tambahkan hanya barang layak jual yang benar-benar kembali; catat satu kali |

Status pembayaran, pemenuhan, dan refund disimpan terpisah agar dana yang sudah diterima tetap tercatat meskipun pesanan perlu direkonsiliasi.

**Invarian inventaris:** `stok_tersedia = stok_fisik − jumlah_reservasi_aktif`, dengan seluruh nilai tidak negatif. Reservasi hanya aktif selama belum ditutup dan waktu server masih sebelum batas kedaluwarsa. Barang tanpa varian memiliki satu SKU internal; pelanggan tidak dipaksa memilih varian buatan.

Proses kedaluwarsa berjalan terjadwal. Jika proses terlambat, perhitungan ketersediaan dan transaksi tetap mengabaikan reservasi yang sudah lewat tenggat. Pembayaran, pelepasan reservasi, dan penerbitan tagihan bersamaan harus dilindungi transaksi database dan penguncian yang sesuai.

Jika admin memverifikasi dana setelah reservasi dilepas, stok harus diperiksa dan diperoleh kembali secara atomik, termasuk ketika dana sebenarnya diterima sebelum tenggat. Jika stok tidak cukup, catat dana dan kebutuhan rekonsiliasi, lalu selesaikan melalui WA tanpa menjanjikan barang yang tidak tersedia.

## 8. Ketentuan pengiriman dan pengambilan

### 8.1 Metode pemenuhan

| Metode | Syarat dan biaya | Penanggung jawab |
| --- | --- | --- |
| Antar gratis reguler | Subtotal bersih minimal Rp50.000 dan jarak rute jalan maksimal 4 km | Admin memeriksa kelayakan dan mengatur pengantaran |
| Antar gratis promo | Tanpa minimum belanja saat promo memenuhi syarat; jarak tetap maksimal 4 km | Server mengevaluasi waktu promo; admin memeriksa jarak dan dana |
| Ambil di toko | Ongkir Rp0; gunakan nomor pesanan setelah lunas dan siap | Pelanggan dan staf |
| GoSend | Biaya disepakati dan dimasukkan dalam tagihan; layanan harus tersedia | Admin mengecek tarif serta memesan di luar website |

| ID | Aturan | Kriteria penerimaan |
| --- | --- | --- |
| FUL-01 | Dasar minimum | Rp50.000 dihitung dari total barang dan jasa setelah seluruh diskon per baris, tanpa ongkir. Nilai tepat Rp50.000 memenuhi syarat reguler. |
| FUL-02 | Batas jarak | Jarak rute jalan dari `[LOKASI_TOKO]` ke alamat tujuan maksimal 4 km. Tepat 4 km memenuhi syarat, lebih dari 4 km tidak. Pemeriksaan manual dicatat admin. |
| FUL-03 | Waktu lunas | Gunakan waktu dana diterima yang sudah diverifikasi, bukan waktu pelanggan membuka WA atau waktu admin menekan tombol lunas. |
| FUL-04 | Antar hari yang sama | Pembayaran penuh sebelum 15.00 WIT pada hari operasional memperoleh jadwal 16.00–18.00 WIT hari yang sama, dengan kesiapan dikonfirmasi. |
| FUL-05 | Antar berikutnya | Pembayaran tepat 15.00 WIT atau setelahnya, atau pada hari tutup, mengikuti jadwal 16.00–18.00 WIT hari operasional berikutnya. |
| FUL-06 | Barang dan jasa | Ketentuan berlaku untuk pesanan alat tulis, jasa, dan campuran. Admin menyepakati kesiapan jasa sebelum menjanjikan slot; bila belum siap, sepakati slot hari operasional yang memungkinkan melalui WA. |
| FUL-07 | Alternatif | Pesanan yang tidak memenuhi syarat gratis memilih ambil di toko atau GoSend melalui WA. Tidak membuat tarif pengantaran toko berbayar baru. |
| FUL-08 | Kalender | Hari buka, jam buka, dan pengecualian hari libur berasal dari pengaturan toko. Semua jadwal publik dan internal menyebut WIT. |

Apabila verifikasi manual terlalu terlambat untuk slot yang semestinya atau kesiapan berubah, admin mengonfirmasi penyesuaian melalui WA dan mencatat jadwal yang disepakati. Sistem tidak menjanjikan pengiriman pada slot yang sudah lewat.

## 9. Promo ongkir gratis terjadwal

### 9.1 Konsep promo

Promo menyerupai informasi flash sale, tetapi manfaatnya adalah **antar gratis tanpa minimum belanja**, bukan potongan harga barang. Pembatasan rute jalan 4 km, verifikasi pembayaran, hari operasional, waktu antar, serta kesiapan pesanan tetap berlaku. Tidak ada kupon atau kuota promo tambahan pada V1.

Pemilik dapat membuat:

- **Jadwal satu kali:** tanggal/jam mulai dan selesai dalam WIT.
- **Jadwal mingguan berulang:** satu atau beberapa hari dengan jam mulai/selesai dalam WIT. Jadwal yang melintasi tengah malam berakhir pada hari berikutnya dan harus ditampilkan dengan tanggal/hari yang jelas.

Setiap jadwal memiliki nama, jenis, periode/hari/jam, dan status diaktifkan atau dinonaktifkan. Jadwal tidak valid atau waktu selesai yang tidak sesuai ditolak. Jadwal promo pertama diisi pemilik; dokumen ini tidak mengarang tanggal promosi.

### 9.2 Tampilan pelanggan

| Kondisi | Informasi yang ditampilkan |
| --- | --- |
| Ada jadwal mendatang | Jadwal WIT, manfaat tanpa minimum, batas 4 km, dan hitung mundur menuju mulai |
| Sedang aktif | Label promo aktif, manfaat tanpa minimum, jadwal WIT, batas 4 km, dan hitung mundur menuju selesai |
| Jadwal yang ditampilkan selesai | Hentikan klaim promo untuk jadwal tersebut; tampilkan promo lain yang masih aktif atau jadwal mendatang, jika ada |
| Tidak ada promo aktif/mendatang | Tampilkan ketentuan reguler minimum Rp50.000 dan batas 4 km |

Informasi tersedia pada beranda, katalog, dan keranjang. Ketentuan minimum reguler tetap mudah ditemukan. Countdown harus menjelaskan jadwal yang dihitung; berakhirnya satu jadwal tidak boleh menonaktifkan manfaat jika jadwal lain masih aktif.

Contoh teks saat aktif: **“Gratis ongkir tanpa minimum belanja selama promo. Maksimal 4 km berdasarkan rute jalan. Pembayaran penuh harus diterima sebelum promo berakhir. Jadwal antar mengikuti ketentuan toko. Semua waktu dalam WIT.”**

Keranjang boleh menunjukkan bahwa subtotal mencapai minimum reguler atau bahwa promo sedang aktif, tetapi tidak menyatakan ongkir pasti gratis sebelum alamat/jarak dan waktu pembayaran diverifikasi.

### 9.3 Kelayakan dan riwayat

| ID | Aturan | Kriteria penerimaan |
| --- | --- | --- |
| PRO-01 | Pengelolaan | Hanya pemilik dapat membuat, mengubah, atau menonaktifkan promo satu kali dan mingguan; staf dapat membacanya. |
| PRO-02 | Batas periode | Promo menggunakan interval `mulai <= waktu_dana_diterima < selesai`. Tepat mulai memenuhi syarat; tepat selesai tidak memenuhi syarat periode tersebut. |
| PRO-03 | Dasar waktu | Waktu dana pembayaran penuh diterima menentukan kelayakan. Waktu membuka website, mengirim WA, atau menerbitkan tagihan tidak mengunci hak promo. |
| PRO-04 | Verifikasi terlambat | Dana yang diterima saat promo tetap berhak atas promo meskipun admin memverifikasi sesudahnya, dengan pemeriksaan stok dan kelayakan lainnya tetap berlaku. |
| PRO-05 | Manfaat | Promo menghapus minimum Rp50.000 dan tidak menghapus batas rute jalan 4 km, ketentuan lunas, atau jadwal antar. Berlaku untuk barang, jasa, dan campuran. |
| PRO-06 | Tumpang tindih | Minimal satu jadwal aktif yang memenuhi waktu pembayaran sudah cukup; manfaat tidak ditumpuk atau diubah menjadi diskon barang. |
| PRO-07 | Perubahan jadwal | Simpan versi aturan dan kejadian promo yang digunakan. Perubahan/penonaktifan tidak mencabut hak yang telah diperoleh berdasarkan dana yang diterima sebelum perubahan tersebut. |
| PRO-08 | Evaluasi server | Sumber kebenaran adalah jadwal server dan waktu dana terverifikasi. Jam perangkat atau perubahan countdown di browser tidak memberikan hak promo. |
| PRO-09 | Informasi tagihan | Untuk subtotal di bawah Rp50.000 yang diharapkan menggunakan promo, tagihan menjelaskan bahwa Rp0 ongkir bergantung pada pembayaran dalam periode promo dan jarak yang memenuhi syarat. |
| PRO-10 | Promo terlewat | Bila dana diterima setelah promo dan subtotal di bawah Rp50.000, pesanan masuk pemeriksaan pemenuhan. Admin menyepakati ambil di toko atau GoSend; ongkir tambahan tidak dibebankan diam-diam. |

Jika GoSend disepakati setelah pembayaran barang/jasa diterima, revisi tagihan mempertahankan pembayaran tersebut, menunjukkan sisa ongkir yang harus dilunasi, dan menahan pengiriman hingga total revisi dibayar penuh. Ini merupakan penyelesaian perubahan pemenuhan, bukan fasilitas DP/cicilan. Perubahan tersebut tidak memperpanjang reservasi awal secara diam-diam.

Keputusan gratis ongkir menyimpan dasar yang dapat ditelusuri: subtotal setelah diskon, hasil pemeriksaan jarak, waktu dana diterima, serta referensi periode/versi promo bila digunakan. Data pembayaran historis tidak dievaluasi ulang hanya menggunakan jadwal promo yang kebetulan aktif sekarang.

### 9.4 Contoh penerimaan aturan

Contoh berikut merupakan skenario pengujian, bukan jadwal toko sebenarnya.

| Kondisi | Hasil |
| --- | --- |
| Subtotal bersih Rp49.999, tidak ada promo, rute 3 km | Tidak memenuhi gratis reguler |
| Subtotal bersih Rp50.000, tidak ada promo, rute 4 km | Memenuhi gratis reguler |
| Nilai sebelum diskon Rp55.000, setelah diskon Rp49.000, tanpa promo | Tidak memenuhi minimum reguler |
| Subtotal Rp10.000, dana diterima saat promo, rute 4 km | Memenuhi gratis promo |
| Subtotal Rp100.000, dana diterima saat promo, rute 4,1 km | Tidak memenuhi gratis reguler maupun promo |
| Tagihan dibuat saat promo; dana diterima sesudah promo selesai; subtotal Rp20.000 | Tidak memperoleh promo, perlu kesepakatan metode pemenuhan |
| Dana diterima 14.59 WIT saat promo; diverifikasi 15.05 WIT | Waktu dana 14.59 digunakan untuk hak promo dan jadwal, dengan kesiapan serta stok diperiksa |
| Dana diterima saat promo pukul 15.00 WIT | Promo dapat berlaku; pengantaran mengikuti hari operasional berikutnya |

## 10. Arsitektur dan kontrak data

### 10.1 Pendekatan

Gunakan satu aplikasi modular berbasis Next.js dan TypeScript. Pilihan ini mengikuti keputusan penggunaan satu bahasa pada antarmuka/server dan deployment VPS sendiri. Pendekatan Laravel/PHP telah dipertimbangkan untuk dashboard operasional; pilihan final adalah Next.js/TypeScript.

Server Components dan rendering server menjadi dasar halaman publik. Client Components digunakan untuk interaksi yang membutuhkan state browser, misalnya keranjang, pemilihan varian, dan countdown. Browser tidak mengambil seluruh katalog untuk melakukan pagination atau sorting sendiri.

```mermaid
flowchart LR
    B[Browser publik dan admin] --> P[Reverse proxy HTTPS]
    P --> N[Next.js App Router]
    N --> C[Modul katalog dan jasa]
    N --> O[Modul pesanan dan inventaris]
    N --> F[Modul pemenuhan dan promo]
    C --> D[(PostgreSQL)]
    O --> D
    F --> D
    N --> V[(Gambar dan cache persisten)]
    J[Proses kedaluwarsa terjadwal] --> D
    D --> BK[Backup terenkripsi di luar VPS]
    V --> BK
```

### 10.2 Model informasi utama

| Konsep | Data dan hubungan utama |
| --- | --- |
| Produk dan kategori | Identitas, slug, nama, deskripsi, kategori, status publikasi, foto |
| SKU / pilihan yang dijual | Produk induk, nama varian opsional, harga, stok fisik, nomor rak internal |
| Gambar produk | Lokasi penyimpanan, dimensi, teks alternatif, urutan, dan versi aset |
| Harga jasa | Nama, spesifikasi, satuan, harga, status tampil |
| Pesanan | Nomor, pelanggan/kontak, metode pemenuhan, alamat bila diperlukan, status dan catatan |
| Baris pesanan / tagihan | Snapshot nama/varian/satuan, jumlah, harga, diskon, subtotal; referensi SKU untuk barang |
| Versi tagihan | Nomor, waktu terbit, tenggat, snapshot rincian, total, ketentuan pemenuhan, dan riwayat revisi |
| Reservasi / mutasi stok | SKU, jumlah, pesanan, waktu mulai/kedaluwarsa, status, alasan, dan pelaku |
| Pembayaran | Nominal, metode/referensi, waktu dana diterima, waktu verifikasi, pelaku |
| Pemenuhan | Metode, jarak rute yang diperiksa, jadwal disepakati, nomor pengambilan/referensi pesanan, status |
| Promo dan versi jadwal | Nama, jenis, jadwal WIT, aktif/nonaktif, riwayat versi, periode kejadian yang digunakan |
| Refund/retur | Pesanan, nominal, keputusan/alasan, barang kembali dan penyesuaian stok terkait |
| Akun dan audit | Identitas pengelola, peran, sesi, tindakan, waktu, referensi objek yang berubah |
| Pengaturan toko | Identitas, WA, lokasi, kalender, dan metode pembayaran |

Tanggal/waktu kejadian disimpan sebagai waktu absolut, lalu ditampilkan dalam WIT. Aturan mingguan dievaluasi berdasarkan kalender lokal `Asia/Jayapura`, bukan zona waktu VPS atau browser.

### 10.3 Batas antarmuka

| Antarmuka | Input/output minimum dan batas |
| --- | --- |
| Query katalog publik | Input pencarian/filter/sort/page tervalidasi; output produk halaman tersebut, total hasil, metadata halaman, serta stok/harga publik. Ukuran halaman tetap 24. |
| Detail produk publik | Hanya produk dan varian yang dipublikasikan; tidak mengirim nomor rak, biaya internal, data pesanan, atau pelanggan. |
| Validasi keranjang | Input identitas SKU dan jumlah; server mengambil harga/stok sendiri dan mengembalikan estimasi terbaru beserta perubahan yang perlu ditinjau. |
| Informasi promo publik | Status, jadwal yang ditampilkan, periode mulai/selesai, waktu server, dan ketentuan. Tidak menjadi bukti kelayakan pembayaran pelanggan. |
| Mutasi admin | Memerlukan sesi dan izin server, validasi input, transaksi stok bila terkait, dan audit. Data otorisasi tidak dipercaya dari browser. |
| Pembuatan/unduh PDF | Hanya admin berwenang; isi dihasilkan dari snapshot tagihan dan tidak menyertakan nomor rak. |

Route Handler dan Server Action menggunakan layanan domain yang sama; aturan harga, stok, dan promo tidak disalin ke beberapa lapisan. Operasi database dan rahasia tetap di server. Tidak diperlukan layanan REST/GraphQL terpisah pada V1.

## 11. Teknologi stabil dan struktur proyek

### 11.1 Baseline teknologi

Versi berikut diverifikasi pada **17 November 2026** melalui Context7 dan/atau sumber resmi. Ini merupakan baseline dokumen, bukan klaim bahwa dependensi sudah dipasang atau diuji bersama.

| Komponen | Baseline stabil | Sumber |
| --- | --- | --- |
| Framework | Next.js 16.4.6 dengan App Router | [Rilis resmi Next.js 16.4.6](https://github.com/vercel/next.js/releases/tag/v16.4.6) |
| Bahasa | TypeScript 7.0.2, mode `strict` | [Pengumuman TypeScript 7 dan versi 7.0.2](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) |
| Antarmuka | React 19.3.0 | [Daftar versi resmi React](https://react.dev/versions) |
| Runtime | Node.js 26.13.1 LTS | [Unduhan dan status LTS Node.js](https://nodejs.org/en/download/) |
| Database | PostgreSQL 18.7 | [Rilis PostgreSQL 18.7; PostgreSQL 19 masih RC](https://www.postgresql.org/about/news/postgresql-187-1712-1616-1520-1425-and-19-rc-2-released-3442/) |
| Optimasi gambar | `next/image` dan pemrosesan gambar server berbasis Sharp yang kompatibel | [Dokumentasi Image](https://nextjs.org/docs/app/api-reference/components/image) |
| Autentikasi admin | Library autentikasi stabil yang kompatibel, sesi server, tanpa pendaftaran publik | Wajib diverifikasi terhadap dokumentasi resmi saat dependensi ditetapkan |

Saat implementasi dimulai, periksa kembali versi stabil terbaru dan kompatibilitas keseluruhan dependency. Kunci versi yang dipasang melalui lockfile dan catat baseline aktual. Jangan menggunakan beta, RC, canary, nightly, atau fitur eksperimental sebagai fondasi. Arsitektur tetap satu aplikasi modular; peningkatan versi tidak menjadi alasan mengganti keputusan produk.

TypeScript 7 menggunakan CLI lokal proyek dalam alur yang didokumentasikan Next.js. Tooling yang memerlukan API compiler JavaScript perlu mengikuti panduan kompatibilitas resmi; jangan mengabaikan kegagalan type-check atau mengambil prerelease sebagai jalan pintas. Referensi: [TypeScript pada Next.js](https://nextjs.org/docs/app/api-reference/config/typescript) dan [panduan transisi resmi TypeScript 7](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/).

### 11.2 Struktur direktori target

```text
stationary_web/
├── docs/
│   ├── PRD.md
│   └── decisions/                 # Keputusan teknis dan perubahan baseline
├── src/
│   ├── app/
│   │   ├── (storefront)/          # Routing dan komposisi halaman publik
│   │   ├── admin/                 # Halaman pengelola dan login
│   │   └── api/                   # Handler yang benar-benar dibutuhkan
│   ├── features/
│   │   ├── catalog/
│   │   ├── cart/
│   │   ├── services/
│   │   ├── inventory/
│   │   ├── orders/                # Termasuk tagihan dan pembayaran
│   │   ├── fulfillment/
│   │   └── promotions/
│   ├── components/               # Komponen UI umum
│   ├── server/                   # Database, auth, storage, audit; server-only
│   └── lib/                      # Utilitas murni yang dibagi
├── database/
│   ├── migrations/
│   └── seeds/                    # Data pengembangan/pengujian
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── scripts/                      # Kedaluwarsa reservasi dan operasional
├── deploy/                       # Konfigurasi VPS, backup, dan runbook
├── public/                       # Aset publik tetap; bukan dokumen pelanggan
├── .env.example                  # Nama variabel tanpa rahasia
└── package.json
```

File routing tetap tipis dan memanggil layanan fitur. Akses database tidak dilakukan langsung dari komponen browser. Penyimpanan gambar dipisahkan melalui antarmuka storage sehingga dapat dipindahkan ke object storage/CDN bila hasil pengukuran kelak membutuhkannya. File persisten berada di volume data, tidak bergantung pada folder source atau build yang diganti saat deployment.

Gunakan nama domain yang konsisten, komponen React `PascalCase`, fungsi/variabel `camelCase`, format otomatis, dan tipe eksplisit pada batas data. Pisahkan tipe publik dari internal, misalnya:

```typescript
type PublicSku = {
  id: string;
  variantLabel: string | null;
  priceRupiah: number;
  availableQuantity: number;
};

type AdminSku = PublicSku & {
  rackNumber: string;
  physicalQuantity: number;
};
```

Contoh tersebut menjelaskan pemisahan data, bukan schema database final. Nomor rak tidak boleh ikut tersebar hanya karena objek internal dikirim seluruhnya ke komponen publik.

### 11.3 Kontrak perintah pengembangan

Perintah berikut harus disediakan pada implementasi. Saat PRD ditulis, aplikasi dan script tersebut belum dibuat.

| Kegiatan | Perintah target |
| --- | --- |
| Pengembangan lokal | `npm run dev` |
| Lint tanpa perubahan otomatis | `npm run lint` |
| Pemeriksaan tipe | `npm run typecheck` |
| Unit test | `npm run test` |
| Integration test | `npm run test:integration` |
| End-to-end test | `npm run test:e2e` |
| Build produksi | `npm run build` |
| Menjalankan build produksi | `npm run start` |

## 12. Responsivitas, aksesibilitas, dan efisiensi

### 12.1 Tampilan

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| UI-01 | Gaya visual | Latar terang, warna aksen terbatas, hierarki harga/CTA jelas, dan foto produk menjadi fokus. Warna/logo menggunakan identitas toko yang disediakan pemilik. |
| UI-02 | Layout fleksibel | Grid dan navigasi menyesuaikan ruang tersedia, diuji pada lebar 320, 375, 768, 1024, 1440, dan 1920 piksel serta ukuran di antaranya. Tidak ada overflow horizontal halaman. |
| UI-03 | Dashboard mobile | Formulir, tabel, dan aksi admin tetap dapat digunakan pada layar kecil; tabel lebar memiliki wadah scroll tersendiri tanpa merusak layout halaman. |
| UI-04 | Aksesibilitas | Keyboard dapat mengakses seluruh tindakan, fokus terlihat, label/error formulir terhubung, kontras memadai, dan informasi tidak bergantung pada warna saja. |
| UI-05 | Zoom dan countdown | Alur utama dapat digunakan pada zoom 200%. Countdown tidak menggeser layout, tidak memuat ulang halaman setiap detik, dan tidak membacakan perubahan setiap detik kepada pembaca layar. |

### 12.2 Strategi gambar dan data

- Gunakan `next/image`, `sizes` sesuai grid, dimensi atau aspek rasio yang diketahui, serta WebP. Browser menerima ukuran sesuai tampilan, bukan foto asli beresolusi penuh untuk thumbnail.
- Gunakan lazy loading pada gambar di bawah layar. Gambar utama penentu LCP dimuat segera; jangan memberi prioritas tinggi pada semua gambar.
- Periksa jenis, ukuran, dan dimensi file unggahan admin; decode dan encode ulang gambar yang diterima. Hindari gambar animasi/berformat aktif yang tidak diperlukan untuk katalog.
- Optimalkan sumber saat unggah dan gunakan cache persisten untuk hasil ukuran responsif. Identitas aset berubah saat foto diganti agar cache lama tidak menampilkan foto yang salah.
- Batasi query dan payload pada halaman yang diminta; tambahkan indeks sesuai query kategori, status, dan pengurutan. Hindari pengambilan gambar/varian yang belum diperlukan.
- Pisahkan bundle dashboard dari storefront; batasi Client Components, library UI besar, animasi, dan script pihak ketiga.
- Cache konten yang layak dicache, dengan invalidasi saat katalog berubah. Stok yang ditampilkan diperbarui dari server dan selalu divalidasi ulang saat transaksi; cache bukan sumber kebenaran reservasi atau hak promo.
- Halaman admin, data pelanggan, pembayaran, dan PDF tidak boleh masuk cache publik bersama.
- Pilih lokasi/kapasitas VPS berdasarkan pengukuran akses dari Papua, kapasitas disk, dan kebutuhan pemrosesan gambar. Migrasi CDN dilakukan bila pengukuran menunjukkan manfaat, bukan hanya berdasarkan jumlah foto.

Panduan resmi: [Image Optimization Next.js](https://nextjs.org/docs/app/api-reference/components/image) dan [self-hosting serta cache persisten](https://nextjs.org/docs/app/guides/self-hosting). Hasil Context7 digunakan untuk menemukan praktik dokumentasi; contoh pada branch pengembangan tetap dicocokkan dengan API rilis stabil yang dipakai.

### 12.3 Target dan cara ukur

| Metrik | Target penerimaan |
| --- | --- |
| Lighthouse Performance mobile | Minimal 90, median tiga pengujian build produksi |
| Largest Contentful Paint (LCP) | Maksimal 2,5 detik |
| Interaction to Next Paint (INP) | Maksimal 200 ms |
| Cumulative Layout Shift (CLS) | Maksimal 0,1 |

Uji beranda, katalog penuh 24 kartu, detail bergambar, keranjang, dan keadaan promo aktif menggunakan data representatif hingga 500 produk beserta variannya. Catat perangkat/profil mobile, throttling, versi alat, kondisi cache, serta hasil tiga pengujian. Sertakan pengujian cache gambar dingin dan hangat untuk mendeteksi biaya optimasi pertama pada VPS.

Lighthouse merupakan pemeriksaan laboratorium sebelum rilis. INP tidak dibuktikan hanya melalui skor Lighthouse; uji interaksi dan, setelah rilis ketika sampel mencukupi, ukur Core Web Vitals pada persentil ke-75 secara terpisah untuk mobile dan desktop. Acuan target: [Core Web Vitals](https://web.dev/articles/vitals).

## 13. Keamanan, deployment, dan operasional

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| SEC-01 | Autentikasi | Gunakan library stabil, hash password yang sesuai, sesi aman, cookie HttpOnly/Secure, serta proteksi permintaan sesuai mekanisme auth yang dipakai. Batasi percobaan login. |
| SEC-02 | Otorisasi | Periksa peran di server pada setiap operasi terlindungi; menyembunyikan menu saja tidak cukup. |
| SEC-03 | Validasi | Validasi input, allowlist sorting, parameter pagination, file gambar, nilai uang, dan transisi status; query database terparameterisasi. |
| SEC-04 | Rahasia dan data | Rahasia tidak masuk repository atau variabel publik. Log meredaksi data pribadi dan kredensial; PDF hanya tersedia bagi admin berwenang. |
| OPS-01 | VPS | Reverse proxy HTTPS di depan aplikasi Node.js; PostgreSQL dan volume data dilindungi. Ikuti [panduan self-hosting resmi](https://nextjs.org/docs/app/guides/self-hosting). |
| OPS-02 | Persistensi | Restart atau penggantian build tidak menghapus database, foto, atau data pesanan. Cache persisten dikelola dengan pemantauan kapasitas. |
| OPS-03 | Proses terjadwal | Pelepasan reservasi kedaluwarsa dan backup dijalankan secara terjadwal; proses aman jika dijalankan ulang atau sempat berhenti. |
| OPS-04 | Backup | Backup database dan foto terenkripsi disimpan di luar VPS. Tujuan, interval, retensi, dan penanggung jawab dicatat pada konfigurasi/runbook sebelum rilis. Cache dapat dibangun ulang dan tidak menggantikan backup sumber. |
| OPS-05 | Pemulihan | Uji restore ke lingkungan terpisah membuktikan konsistensi pesanan, stok, akun, dan gambar; hasil dan durasi dicatat. |
| OPS-06 | Pemantauan | Pantau uptime, error, ruang disk, kedaluwarsa reservasi, dan kegagalan backup. Peringatan diterima penanggung jawab operasional yang ditetapkan. |
| OPS-07 | Deployment | Migrasi, backup sebelum perubahan berisiko, pemeriksaan kesehatan, dan prosedur rollback dicatat. Jangan menurunkan quality gate untuk meloloskan build. |

## 14. Strategi pengujian dan penerimaan

### 14.1 Tingkat pengujian

- **Unit:** perhitungan diskon/total, minimum belanja, batas waktu WIT, kejadian jadwal mingguan, dan kelayakan promo.
- **Integration dengan PostgreSQL:** reservasi, mutasi stok, penerbitan tagihan, kedaluwarsa, pencatatan dana, konkurensi, serta otorisasi server.
- **End-to-end:** alur katalog sampai handoff WA, pengelolaan pesanan, PDF, akses pemilik/staf, dan pemenuhan. Pembayaran, WA, serta GoSend eksternal diuji melalui alur manual terkontrol; tidak mengirim pesan atau memesan kurir nyata dari test otomatis.
- **Manual dan performa:** responsivitas, keyboard, zoom, browser, PDF, gambar gagal, koneksi lambat, serta restore backup.

### 14.2 Matriks skenario utama

| ID uji | Skenario | Hasil yang harus dibuktikan | Acuan |
| --- | --- | --- | --- |
| T-01 | Kombinasi pencarian, filter, sorting, dan pagination pada 500 produk | Hasil benar, halaman maksimal 24 kartu, URL pulih setelah refresh/kembali, tidak memuat seluruh katalog | CAT-05–CAT-08 |
| T-02 | Nilai sort sama, halaman terakhir, hasil kosong, dan parameter halaman tidak valid | Urutan konsisten, navigasi valid, keadaan kosong/error aman | CAT-06–CAT-08 |
| T-03 | Varian berbeda, stok nol, harga berubah, dan barang tidak dipublikasikan saat ada di keranjang | Validasi terbaru terlihat sebelum WA; tidak menjanjikan stok/harga lama | CAT-01, CAT-03, CART-02–CART-04 |
| T-04 | Handoff mobile/desktop, karakter khusus, ringkasan panjang, serta WA gagal terbuka | Pesan benar dan fallback salin tersedia; tidak membuat order/reservasi | WA-01–WA-03 |
| T-05 | Dua admin menerbitkan tagihan untuk stok terakhir secara bersamaan | Hanya transaksi yang memperoleh stok berhasil; tidak ada stok negatif atau tagihan parsial | ORD-03, ORD-04 |
| T-06 | Batas tepat satu jam, worker terlambat, restart proses, dan pembatalan berulang | Reservasi tidak dihitung setelah tenggat dan tidak dilepas dua kali | ORD-04, OPS-03 |
| T-07 | Verifikasi dana setelah stok dilepas, termasuk dana yang diterima sebelum tenggat | Stok diperiksa ulang; dana tetap tercatat dan kekurangan masuk rekonsiliasi | ORD-05, ORD-06 |
| T-08 | Klik/verifikasi pembayaran ganda bersamaan dengan kedaluwarsa | Penjualan dan mutasi stok tepat satu kali | ORD-06 |
| T-09 | Barang, jasa, campuran, diskon rupiah/persen, pembulatan, dan potongan berlebih | Total server/PDF identik; input tidak valid ditolak | ORD-02, INV-01 |
| T-10 | Harga produk diubah setelah tagihan diterbitkan dan tagihan direvisi | Snapshot lama tetap sama; revisi serta pembayaran dapat ditelusuri | INV-02, INV-03 |
| T-11 | Subtotal bersih Rp49.999, Rp50.000, Rp50.001; diskon menurunkan nilai di bawah minimum | Minimum dihitung setelah diskon untuk barang+jasa, tanpa ongkir | FUL-01 |
| T-12 | Rute tepat 4 km dan lebih dari 4 km, termasuk selama promo | Batas tetap berlaku pada reguler maupun promo | FUL-02, PRO-05 |
| T-13 | Dana 14.59, tepat 15.00 WIT, hari tutup, dan libur beruntun | Jadwal hari sama/berikutnya sesuai kalender WIT dan kesiapan | FUL-03–FUL-08 |
| T-14 | Promo satu kali: sebelum mulai, tepat mulai, saat aktif, tepat selesai | Interval awal inklusif/akhir eksklusif diterapkan dan tampilan berpindah benar | PRO-02, PRO-08 |
| T-15 | Jadwal mingguan, lintas tengah malam, dan dua jadwal bertumpang tindih | Kejadian WIT benar; satu jadwal selesai tidak menghapus promo lain yang aktif | PRO-05, PRO-06 |
| T-16 | Dana saat promo diverifikasi setelah promo; jadwal kemudian diubah/dinonaktifkan | Hak berdasarkan waktu historis dipertahankan dan dapat ditelusuri | PRO-03, PRO-04, PRO-07 |
| T-17 | Tagihan terbit saat promo, dibayar setelah promo, subtotal di bawah Rp50.000 | Tidak ada hak promo otomatis; pemenuhan direkonsiliasi tanpa ongkir tersembunyi | PRO-09, PRO-10 |
| T-18 | Pindah ke GoSend setelah dana barang diterima | Pembayaran lama utuh, revisi memuat sisa ongkir, pengiriman menunggu total penuh | INV-03, PRO-10 |
| T-19 | Nomor pengambilan, jasa belum siap, GoSend tidak tersedia | Penyerahan/pengiriman hanya terjadi setelah kesepakatan dan kesiapan valid | ORD-07, ORD-08, FUL-06, FUL-07 |
| T-20 | Refund manual, barang rusak belum kembali, retur layak jual, aksi diulang | Refund tidak otomatis menambah stok; pengembalian yang valid dicatat satu kali | ORD-09 |
| T-21 | Staf mencoba mengelola akun, refund, dan jadwal promo; sesi dinonaktifkan | Permintaan ditolak server, bukan hanya menu disembunyikan | ADM-01, SEC-02 |
| T-22 | Inspeksi HTML, payload, pesan WA, PDF, dan endpoint publik | Tidak ada nomor rak, informasi pelanggan lain, atau data internal | CAT-04, INV-04, SEC-04 |
| T-23 | Lebar 320–1920 piksel, keyboard, zoom 200%, gambar gagal, countdown | Alur dapat digunakan, fokus terlihat, layout stabil, fallback jelas | UI-01–UI-05 |
| T-24 | Build produksi dengan foto representatif, cache dingin/hangat, profil mobile | Target bagian 12 terukur; bundle admin tidak dimuat pada storefront | Bagian 12 |
| T-25 | Restore backup dan restart/redeploy | Pesanan/stok/foto konsisten dan proses terjadwal kembali berjalan | OPS-02–OPS-07 |

Browser penerimaan mencakup Chrome, Firefox, dan Safari versi stabil yang masih didukung, dengan pemeriksaan desktop serta mobile Android/iOS yang relevan. Jangan mengklaim lulus browser yang tidak benar-benar diuji.

## 15. Data wajib sebelum peluncuran

| Isian | Pemilik/penanggung jawab menyediakan | Digunakan untuk |
| --- | --- | --- |
| `[NAMA_TOKO]`, `[LOGO_TOKO]`, `[WARNA_AKSEN]` | Identitas yang sebenarnya | Halaman publik dan PDF |
| `[NOMOR_WA_TOKO]` | Nomor aktif beserta kode negara | Seluruh CTA dan handoff WA |
| `[ALAMAT_TOKO]`, `[LOKASI_TOKO]`, `[TAUTAN_PETA]` | Alamat dan titik acuan | Kontak, pengambilan, pemeriksaan rute 4 km |
| `[KALENDER_OPERASIONAL]` | Hari/jam buka dan pengecualian libur dalam WIT | Jadwal antar hari sama/berikutnya |
| `[METODE_PEMBAYARAN]` | Metode, rekening/tujuan, dan instruksi pembayaran penuh | Tagihan dan verifikasi admin |
| `[DATA_KATALOG]` | Produk, varian, harga, kategori, foto, stok awal, nomor rak | Katalog dan inventaris |
| `[HARGA_JASA]` | Jenis, spesifikasi, satuan, harga dan catatan pengerjaan | Halaman print/fotocopy |
| `[JADWAL_PROMO]` | Jadwal satu kali dan/atau mingguan yang benar-benar akan dijalankan | Informasi promo; tanpa isian, tampilkan aturan reguler |
| `[AKUN_PEMILIK]`, `[AKUN_STAF]` | Identitas pengelola dan peran | Akses dashboard |
| `[DOMAIN]`, `[VPS]` | Domain, kapasitas, lokasi, serta akses deployment | Produksi dan pengukuran koneksi Papua |
| `[BACKUP]`, `[PENANGGUNG_JAWAB_OPERASIONAL]` | Tujuan luar VPS, kunci, interval/retensi backup, dan penerima peringatan | Pemulihan dan pemantauan |

### 15.1 Checklist rilis

- [ ] Semua isian wajib telah menggunakan data sebenarnya dan tidak menampilkan placeholder kepada pelanggan.
- [ ] Harga/stok/varian/rak awal dan harga jasa diverifikasi oleh pemilik atau staf.
- [ ] WA, alamat toko, kalender WIT, dan metode pembayaran telah diuji.
- [ ] Ketentuan reguler Rp50.000, promo tanpa minimum, batas rute 4 km, dan jadwal antar ditampilkan konsisten.
- [ ] Akun dan hak akses telah diuji; tidak ada pendaftaran admin publik.
- [ ] Seluruh skenario kritis stok, tagihan, promo, pembayaran, dan privasi lulus.
- [ ] Lint, pemeriksaan tipe, pengujian relevan, dan build produksi lulus dengan hasil tercatat.
- [ ] Responsivitas, aksesibilitas, PDF, browser, dan target performa telah diperiksa.
- [ ] HTTPS, persistensi, proses kedaluwarsa, pemantauan, backup luar VPS, dan uji restore tersedia.
- [ ] Prosedur verifikasi dana, pengiriman manual, refund, perubahan tagihan, dan rollback dipahami pengelola.

### 15.2 Batas perubahan

Selalu pertahankan aturan server untuk stok, pembayaran, privasi nomor rak, dan riwayat tagihan. Perubahan keputusan bisnis seperti minimum belanja, radius, masa reservasi, cara pembayaran, atau hak promo harus diperbarui pada PRD sebelum diterapkan. Jangan mengarang data toko, menghapus riwayat keuangan, atau menurunkan target kualitas agar pengujian tampak lulus.

Tidak ada pertanyaan produk terbuka yang menghalangi PRD V1 ini. Data operasional pada tabel di atas tetap merupakan prasyarat peluncuran. Pemilihan library pendukung dan ukuran VPS mengikuti kompatibilitas stabil serta pengukuran implementasi, tanpa mengubah kebutuhan bisnis yang telah disepakati.

## 16. Referensi resmi

Referensi diperiksa pada **17 November 2026**. Context7 digunakan untuk menelusuri dokumentasi Next.js; URL di bawah merujuk langsung ke sumber resmi agar dapat diverifikasi kembali.

| Sumber | Kegunaan dalam PRD |
| --- | --- |
| [Next.js 16.4.6 — GitHub resmi](https://github.com/vercel/next.js/releases/tag/v16.4.6) | Baseline rilis framework stabil |
| [TypeScript 7 — blog resmi Microsoft](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) | Baseline bahasa dan kompatibilitas tooling |
| [React Versions](https://react.dev/versions) | Baseline React stabil |
| [Node.js Download](https://nodejs.org/en/download/) | Runtime LTS |
| [PostgreSQL 18.7 release announcement](https://www.postgresql.org/about/news/postgresql-187-1712-1616-1520-1425-and-19-rc-2-released-3442/) | Database stabil; membedakan rilis stabil dari RC |
| [Next.js TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript) | Penggunaan TypeScript pada framework |
| [Next.js Image](https://nextjs.org/docs/app/api-reference/components/image) | Ukuran responsif, format gambar, lazy loading, dan cache |
| [Next.js Self-Hosting](https://nextjs.org/docs/app/guides/self-hosting) | Reverse proxy, persistensi, dan deployment VPS |
| [Web Vitals — web.dev](https://web.dev/articles/vitals) | Target LCP/INP/CLS dan evaluasi persentil ke-75 |

Versi pustaka dapat berubah setelah tanggal dokumen. Verifikasi ulang sumber resmi pada awal implementasi dan simpan versi aktual yang telah lulus pemeriksaan kompatibilitas; hindari mengambil versi terbaru hanya berdasarkan ingatan atau label prerelease.


## 17. Klarifikasi frontend dan pekerjaan backend — 18 November 2026

Pemeriksaan UX membedakan perilaku antarmuka yang dapat diselesaikan pada frontend dengan fondasi backend yang masih diperlukan. Adapter JSON dan pemilih akun hanya untuk demo; keberadaan cookie sesi demo belum memenuhi autentikasi produksi ADM-01/SEC-01.

### 17.1 Perilaku frontend

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| UX-01 | Navigasi aktif | Menu halaman aktif memiliki latar dan teks tegas tanpa garis bawah, serta `aria-current`; detail produk menandai Produk. Berlaku pada desktop dan menu ringkas. |
| UX-02 | Ringkasan varian kartu | Maksimal dua nama varian, diikuti `+N lainnya` bila lebih; nama panjang dipotong secara visual, informasi penuh tersedia pada detail. Produk tanpa nama varian tidak diberi varian buatan. |
| UX-03 | Filter otomatis | Tidak ada tombol Terapkan; filter/sort langsung berjalan, pencarian memakai jeda 350 ms atau Enter. Perubahan mereset halaman pertama, mempertahankan kombinasi parameter dan riwayat navigasi, serta menampilkan pemuatan. Respons usang tidak boleh mengembalikan pilihan sebelumnya. Lebar pencarian dibanding tiap filter adalah 2:1 pada ≥1024 px; pada 768–1023 px pencarian berada pada baris tersendiri. Di bawah 768 px, tiga filter masuk dropdown mengambang maksimal 360 px, pencarian tetap di luar, jumlah pilihan nondefault terlihat, dan dropdown tetap terbuka setelah perubahan. Klik di luar/Escape/pemicu menutup dropdown. |
| UX-04 | Tautan dan ikon | Tautan footer memiliki hover dan fokus terlihat. Keranjang pada navbar hanya ikon dan angka secara visual, dengan nama aksesibel yang menjelaskan jumlah barang. |
| UX-05 | Navbar ringkas dan sticky | Navbar satu baris berisi identitas toko, navigasi, pencarian ikon, dan keranjang. Di bawah 1280 px hamburger membuka dialog seluruh viewport dengan tautan di tengah layar, latar kaca putih kehijauan 80% dan blur 12 px (fallback solid), tombol tutup, penguncian scroll halaman, pengelolaan fokus, dan Escape. Dialog ditutup saat navigasi atau beralih ke desktop; teks wilayah dihapus. Pencarian dibuka dalam panel dengan fokus, Escape, dan pengembalian fokus. Navbar dan banner/countdown ongkir tetap di atas saat scroll; strip demo berada di luarnya. Ketentuan gratis ongkir reguler/promo tetap tersedia. |
| UX-06 | Hasil simpan | Keberhasilan yang sudah dikonfirmasi server muncul sebagai notifikasi mengambang spesifik selama enam detik dan dapat ditutup. Kegagalan mempertahankan input dan pesan pada form. Pengiriman ganda dicegah. Gagal memuat ulang sesudah mutasi berhasil diberi pesan bahwa data telah tersimpan. |
| UX-07 | Inventaris dan urutan | Filter awalan rak mendukung A, B, AA, dan kelompok tanpa awalan huruf. Daftar pengelola menampilkan data baru di atas; mengedit data lama atau mengoreksi stok tidak mengubah waktu pembuatannya. |
| UX-08 | Tampilan login | Form email/kata sandi menjadi tampilan utama. Selama backend belum tersedia, tombol Masuk dinonaktifkan dengan keterangan yang jelas. Akses demo terpisah membuka pemilih akun contoh. Respons 401 menghapus tampilan data admin dan mengarahkan ke login; error jaringan tidak dianggap sebagai logout. |
| UX-09 | Stok habis jelas | Jika seluruh varian habis, foto grayscale dengan lapisan abu-abu gelap 40%, label Stok habis besar/kontras di tengah gambar dan status jelas di bawah harga. Detail tetap dapat dibuka, zoom hover dinonaktifkan; sebagian varian tersedia tidak diberi efek habis. |
| UX-10 | Proporsi countdown | Pada ≥1024 px, informasi, countdown, dan ketentuan memakai tiga kolom `minmax(0, 2fr) minmax(220px, 1fr) auto`, jarak 24 px. Label berada di atas angka; tanpa jadwal kolom timer tidak menyisakan ruang. Di bawahnya informasi menempati baris pertama dan timer/ketentuan baris kedua. Angka tabular berukuran stabil dan mendukung durasi di atas 99 jam tanpa overflow. |
| UX-11 | Dialog pengelola | Judul dan tombol tutup selalu terlihat saat isi dialog digulir, termasuk pada layar ponsel dan layar pendek. |
| UX-12 | Tabel draft pesanan | Setiap barang atau jasa menempati satu baris dengan jumlah, harga satuan, diskon rupiah/persen, dan nilai sebelum/sesudah diskon. Baris baru disorot. Di layar sempit, tabel bergeser ke samping dengan kolom barang/jasa tetap terlihat. Ringkasan subtotal, diskon, ongkir, dan total dihitung langsung di luar area gulir tabel; input diskon tidak valid ditandai pada baris terkait dan mencegah penyimpanan. |
| UX-13 | Form refund | Tampilkan dana diterima, refund sebelumnya, dan sisa yang bisa direfund. Jumlah retur dimasukkan per SKU yang masih dapat kembali ke stok; jasa tidak masuk daftar. Bila tidak ada dana tercatat, jelaskan penyebabnya sebelum pemilik mengisi form. |

Kelima penyesuaian tampilan pada revisi 1.2 termasuk frontend; data stok/jadwal dan kontrak backend yang sudah ada tetap menjadi sumber kebenaran. Blur hanya dipakai saat dialog menu terbuka dan tidak dianimasikan.

### 17.2 Pekerjaan backend sebelum operasional

- Implementasikan autentikasi akun aktif menggunakan email unik dan kata sandi, library stabil yang kompatibel, hash kata sandi, pembatasan percobaan login, cookie HttpOnly/Secure, dan sesi server yang dapat dicabut. Pendaftaran publik tetap tidak tersedia; pemilik menyediakan akun staf.
- Lindungi akses halaman dashboard di server, setiap query/mutasi admin, dan unduhan PDF. Periksa peran terkini; akun nonaktif tidak dapat menggunakan sesi lama. Frontend harus menerima status 401 untuk sesi tidak sah dan 403 untuk izin tidak mencukupi.
- Nonaktifkan jalur login demo dan publikasi daftar akun demo pada lingkungan produksi. Form email/kata sandi tidak boleh diterima hanya berdasarkan pilihan peran atau keberadaan akun yang dikirim browser.
- Sediakan waktu pembuatan yang ditetapkan server dan urutan default menurun dengan ID unik sebagai pembeda pada query daftar pengelola. Filter awalan huruf rak dijalankan sebelum pagination. Untuk demo lama tanpa timestamp, urutan penambahan tersimpan dapat menjadi fallback tampilan; produksi menggunakan timestamp server.
- Pertahankan query katalog publik pada server, maksimal 24 produk per halaman. Kontrol otomatis di frontend tidak berarti seluruh katalog diunduh ke browser.
- Rekonsiliasi pesanan lama berstatus lunas/selesai yang tidak memiliki riwayat penerimaan dana menggunakan bukti transaksi. Catat nominal dan waktu dana diterima beserta pelaku verifikasi. Jangan menurunkan nominal pembayaran dari total tagihan atau status pemenuhan. Contoh di demo adalah pesanan selesai Rp15.000 dengan dana tercatat Rp0; refund tetap tertahan sampai ada catatan pembayaran yang sah. Backend memvalidasi nominal refund dan seluruh retur SKU secara atomik sesuai ORD-09.

### 17.3 Skenario penerimaan tambahan

Periksa navigasi aktif hingga halaman detail, navbar/promo saat scroll pada 320–1920 px dan zoom 200%, pencarian keyboard, filter cepat dan kembali/maju, nama varian panjang, notifikasi simpan gagal/berhasil dengan refresh gagal, filter rak gabungan, serta urutan data baru setelah refresh. Untuk autentikasi produksi, uji akses langsung tanpa sesi, sesi kedaluwarsa/dicabut, kredensial salah, pembatasan percobaan login, izin staf, dan penonaktifan akun.

Catatan verifikasi revisi 1.1 (18 November 2026): median LCP katalog pada simulasi mobile lokal masih 2,599 detik terhadap target maksimal 2,5 detik; median skor performa 90 dan CLS 0. Target bagian 12 tetap berlaku. Ini tindak lanjut optimasi frontend yang harus diverifikasi kembali sebelum rilis; rincian hasil dan batas ukur ada pada [laporan verifikasi](VERIFICATION.md).

Verifikasi revisi 1.2: satu audit mobile memberi skor beranda 92/LCP 2,472 detik dan katalog 91/LCP 2,648 detik, CLS 0. Target skor tercapai pada audit tersebut; target LCP katalog tetap memerlukan optimasi frontend lanjutan. Rincian dan batas pengukuran dicatat pada laporan verifikasi.
