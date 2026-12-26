export default function Loading() {
  return (
    <main id="main" className="container page-space">
      <div className="skeleton" role="status" aria-busy="true">
        Sedang menyiapkan halaman…
      </div>
    </main>
  );
}
