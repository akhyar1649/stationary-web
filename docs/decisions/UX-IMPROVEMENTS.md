# Perbaikan UX — 18 November 2026

Rencana: navbar aktif/satu baris/sticky dan pencarian ikon, ringkasan varian, filter otomatis, hover footer, notifikasi simpan, filter rak, urutan data terbaru, login frontend + demo terpisah, serta catatan backend PRD.

- [x] Navigasi dan katalog
- [x] Notifikasi, inventaris, urutan admin
- [x] Login dan status HTTP
- [x] Dokumentasi PRD
- [x] Verifikasi browser dan build

Ruling: bekerja pada workspace yang tersedia tanpa commit/worktree — `.git` bukan repository Git yang dapat digunakan; perubahan tetap dapat ditinjau melalui file.

Peninjauan independen menemukan tiga regresi yang perlu ditutup: debounce harus dibatalkan pada navigasi riwayat, hasil pembacaan admin lama tidak boleh menimpa refresh sesudah simpan, serta unggahan foto harus mengikuti pengalihan sesi 401. Ketiganya ditambahkan sebagai skenario browser tersendiri.

Infrastruktur QA: port 3002, file `/tmp/stationary-ux-qa.json`, dan `QA_DIST_DIR=.next-qa`; preview port 3000 tidak digunakan untuk verifikasi akhir. `PLAYWRIGHT_BASE_URL` memilih origin pengujian tanpa mengubah default proyek.

Ketiga temuan reviewer telah direproduksi pada build produksi dan diperbaiki: timer dibatalkan saat `popstate`, hasil GET admin diberi urutan, dan unggahan memakai helper HTTP dengan penanganan 401 terpusat. Pesan refresh gagal sesudah simpan juga dipertahankan selama refresh belum berhasil. Seluruh skenario diulang pada build akhir.

Pemeriksaan browser produksi menangkap fokus pencarian yang berbeda dari development. Pemicu kini memfokuskan input secara eksplisit setelah `showModal`; tes pembukaan/penutupan di enam lebar layar dijalankan ulang pada kedua browser.

Hasil regresi: 16 skenario inti (8 per browser) lulus; suite UX terakhir lulus 16/16 di Chromium dan Firefox setelah perbaikan fokus. Total 32 kombinasi skenario/browser terverifikasi, ditambah 17 unit dan 2 integration test. Lint, TypeScript strict, dan build produksi Node.js 26.13.1 lulus. Tidak ada temuan reviewer yang ditunda.

Pemeriksaan performa mobile awal: beranda 92/LCP 2,402 dtk/CLS 0, katalog 91/LCP 2,663 dtk/CLS 0. Gambar pertama katalog diberi `loading=eager` dan `fetchPriority=high` sesuai dokumentasi Next.js terpasang; gambar lainnya tetap lazy. Regresi katalog dan Lighthouse dijalankan ulang untuk memeriksa hasil.

Prioritas gambar saja belum memenuhi target laboratorium: tiga audit katalog memberi skor 90/89/86 dan LCP sekitar 2,6 detik. Profil jaringan memperlihatkan prefetch detail produk sebelum pengguna bernavigasi. Tes jaringan mereproduksi pemuatan ini; prefetch kartu dan tautan header dinonaktifkan, serta sinkronisasi filter menghindari render ulang jika nilai URL tidak berubah. Navigasi klik dan filter diuji ulang.

Regresi katalog/jaringan terakhir lulus 8/8. Percobaan decoding sinkron tidak memberi perbaikan dan dibatalkan. Median Lighthouse katalog akhir 90, LCP 2,599 dtk, CLS 0; gap 99 ms terhadap target LCP dicatat eksplisit sebagai tindak lanjut frontend pada PRD dan laporan verifikasi. Target kualitas tidak diturunkan.
