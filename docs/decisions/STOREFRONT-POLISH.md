# Penyempurnaan storefront — 18 November 2026

Rencana disetujui: penanda stok habis; pencarian lebih lebar/dropdown filter mobile; navigasi aktif tanpa underline; hamburger kaca blur layar penuh; proporsi countdown laptop.

- [x] Komponen dan perilaku
- [x] PRD dan referensi
- [x] Verifikasi browser, aksesibilitas, performa, dan build

Workspace Git tidak tersedia (`.git` bukan repository yang dapat digunakan). QA memakai port 3004, build `.next-qa`, dan data `/tmp/stationary-polish-qa.json`, terpisah dari preview pengguna.

Perbaikan runtime: dialog memakai scroll lock yang mempertahankan posisi halaman dan mengembalikan fokus tanpa memaksa scroll. Pengujian memakai klik koordinat untuk meniru tap nyata karena auto-scroll locator Chromium memindahkan halaman sebelum event klik. ID input/popover dibuat per-instance agar label dan pemicu tidak tertukar saat Next.js menyimpan halaman tersembunyi. Dropdown diutamakan di bawah pemicu, dibatasi viewport, dan ditutup ketika pemicu keluar layar.

Pemeriksaan navigasi Kembali melalui browser juga memastikan dialog dan popover tertutup dan scroll lock pulih saat halaman berganti. Uji responsive mencakup viewport efektif 720×450 sebagai reflow setara zoom 200% dari 1440×900, serta landscape 667×320.

Verifikasi fungsi selesai: 17 unit, 2 integration test, Chromium 22/22, Firefox 22/22, lint, typecheck, dan build Node.js 26.13.1 lulus. Proyek browser dijalankan terpisah setelah proses gabungan dihentikan lingkungan eksekusi.

Lighthouse mobile satu audit/halaman: beranda 92/LCP 2,472 dtk, katalog 91/LCP 2,648 dtk; CLS 0 dan tanpa warning. Target LCP katalog belum tercapai dan tetap dicatat sebagai tindak lanjut frontend. Bukti visual dan hasil lengkap ada di docs/VERIFICATION.md.
