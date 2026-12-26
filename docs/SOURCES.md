# Sumber dan dependensi frontend

Diperiksa 17 November 2026 melalui Context7, dokumentasi resmi, serta metadata registry npm saat instalasi. Versi aktual dikunci pada `package-lock.json`.

## Dokumentasi

- [Next.js 16.4.6](https://github.com/vercel/next.js/releases/tag/v16.4.6).
- [React versions](https://react.dev/versions); registry saat instalasi menyediakan patch React/React DOM 19.3.1.
- [TypeScript 7](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) dan [dukungan CLI Next.js](https://nextjs.org/docs/app/api-reference/config/typescript).
- [Node.js LTS](https://nodejs.org/en/download/).
- [Server dan Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components).
- [Next.js Image](https://nextjs.org/docs/app/api-reference/components/image).
- [Next.js Link dan pengaturan prefetch](https://nextjs.org/docs/app/api-reference/components/link); pemuatan awal halaman admin/keranjang dinonaktifkan pada storefront.
- [React PDF compatibility](https://react-pdf.org/docs/v4/compatibility) dan [pembuatan PDF on the fly](https://react-pdf.org/docs/v4/advanced#on-the-fly-rendering).
- [Core Web Vitals](https://web.dev/articles/vitals).

## Foto demo

Foto generik berasal dari Unsplash dan hanya merepresentasikan suasana/perlengkapan, bukan foto atau spesifikasi barang toko sebenarnya. Aset disimpan lokal, diperkecil, dan dikonversi menjadi WebP. Rujukan izin: [Unsplash License](https://unsplash.com/license). Jangan menyalin aset berbayar Unsplash+ tanpa lisensi yang sesuai.

| Aset lokal | Sumber unduhan |
| --- | --- |
| hero.webp | [Unsplash photo-1513542789411-b6a5d4f31634](https://images.unsplash.com/photo-1513542789411-b6a5d4f31634) |
| pens.webp | [Unsplash photo-1585336261022-680e295ce3fe](https://images.unsplash.com/photo-1585336261022-680e295ce3fe) |
| paper.webp | [Unsplash photo-1531346878377-a5be20888e57](https://images.unsplash.com/photo-1531346878377-a5be20888e57) |
| folders.webp | [Unsplash photo-1503676260728-1c00da094a0b](https://images.unsplash.com/photo-1503676260728-1c00da094a0b) |
| desk.webp | [Unsplash photo-1497215728101-856f4ea42174](https://images.unsplash.com/photo-1497215728101-856f4ea42174) |
| pencils.webp | [Unsplash photo-1513364776144-60967b0f800f](https://images.unsplash.com/photo-1513364776144-60967b0f800f) |
| office.webp | [Unsplash photo-1455390582262-044cdead277a](https://images.unsplash.com/photo-1455390582262-044cdead277a) |

Struktur katalog MUJI dan pola navigasi/tabel dashboard perdagangan digunakan sebagai referensi hierarki umum, tanpa mengambil merek, teks, kode, atau foto produk mereka.

Perbaikan UX 18 November 2026 memakai dokumentasi bundled Next.js 16.4.6 pada `node_modules/next/dist/docs/`, serta referensi Context7 rilis stabil 16.4.5 untuk [penanda navigasi aktif](https://nextjs.org/docs/app/api-reference/functions/use-pathname) dan [navigasi parameter URL](https://nextjs.org/docs/app/api-reference/functions/use-router). Dependency tidak diubah.

Optimasi akhir memberi prioritas hanya pada gambar pertama katalog menggunakan `loading=eager` dan `fetchPriority=high`, mengikuti [properti Image resmi](https://nextjs.org/docs/app/api-reference/components/image#loading). Prefetch kartu produk/header dinonaktifkan untuk mengurangi pemuatan awal; tes jaringan memeriksa bahwa detail belum diambil sebelum navigasi.


Penyempurnaan storefront memakai API browser stabil tanpa dependency tambahan: [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using) untuk dropdown nonmodal dengan light dismiss/Escape, [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) untuk navigasi modal layar penuh, dan [backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter) dengan fallback solid. API routing tetap mengikuti dokumentasi Next.js terpasang.
