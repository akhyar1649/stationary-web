# Pelaksanaan frontend

Acuan: ../PRD.md dan rencana frontend yang disetujui pada percakapan.

- [x] Fondasi, kontrak data, dan pengujian aturan bisnis.
- [x] Store JSON atomik, adapter API demo, dan peran demo server.
- [x] Seluruh halaman publik dan interaksi keranjang.
- [x] Dashboard katalog, stok, jasa, pesanan, promo, refund, akun/pengaturan.
- [x] PDF, foto lokal, sinkronisasi, dokumentasi.
- [x] Verifikasi tipe, lint, tes, build, Chromium/Firefox, aksesibilitas otomatis, dan performa lokal; batas WebKit serta verifikasi perangkat nyata dicatat pada laporan.

Ruling: direktori .git yang disediakan bukan repository Git yang dapat digunakan. Implementasi dilakukan pada workspace pengguna tanpa mengubah metadata .git atau membuat repository baru.
Ruling: demo memakai server JSON satu proses, bukan database produksi; penguncian dan pergantian file atomik mencukupi untuk demo lokal. Endpoint admin memerlukan sesi demo acak dan pemeriksaan peran; login pemilihan peran hanya untuk lingkungan demo.
Ruling: autentikasi, pembayaran, GoSend, dan kelayakan transaksi nyata tetap memerlukan backend produksi. Seluruh data awal dan PDF diberi penanda demo.

## Perbaikan hasil peninjauan

- Formulir produk yang dibuka sebelum stok berubah ditolak melalui versi data, sehingga penyimpanan metadata tidak mengembalikan stok yang sudah terjual.
- Pemeriksaan ulang dana menggunakan waktu penerimaan dari riwayat pembayaran; refund tidak dapat diubah menjadi lunas tanpa dana baru.
- Snapshot revisi PDF menunjukkan dana yang telah diterima dan saldo ongkir yang tersisa.
- Versi promo yang telah ditutup tidak dapat disunting kembali oleh formulir lama; batas historisnya tidak diperpanjang.
- Penanda pengurangan inventaris dipisahkan dari status pemenuhan agar retur bertahap sah dapat dicatat tanpa menambah barang yang belum pernah terjual.
- Menu admin mobile yang tertutup disembunyikan dari navigasi keyboard. Menu terbuka mengelola fokus, Escape, dan pengembalian fokus ke tombol pembuka.
- Wadah tabel dapat difokuskan dan digulir dengan keyboard, memiliki nama aksesibel, serta indikator fokus.
- Pembacaan pertama menyimpan seed secara atomik dan berurutan agar jadwal promo tidak dibuat ulang pada setiap permintaan sebelum mutasi pertama.
- Prefetch navigasi admin/keranjang dimatikan pada header publik setelah pengukuran jaringan menunjukkan pemuatan yang tidak dibutuhkan saat kunjungan awal; navigasi normal tetap berfungsi.

Tes regresi mencakup skenario-skenario tersebut. Hasil verifikasi akhir dirangkum di `docs/VERIFICATION.md`.
