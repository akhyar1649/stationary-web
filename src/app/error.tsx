"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="empty">
      <h1>Halaman belum dapat dimuat.</h1>
      <p>Periksa koneksi, lalu coba kembali.</p>
      <button type="button" className="button primary" onClick={reset}>
        Coba lagi
      </button>
    </main>
  );
}
