"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PencilRuler, ArrowRight } from "lucide-react";
import { request } from "@/lib/client";
import type { Account } from "@/lib/types";
export default function Login() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [demo, setDemo] = useState(false),
    [accounts, setAccounts] = useState<Account[]>([]);
  const router = useRouter();
  useEffect(() => {
    if (!demo) return;
    request<{ demoAccounts: Account[] }>("public")
      .then((d) => setAccounts(d.demoAccounts))
      .catch((e) => setError(e.message));
  }, [demo]);
  return (
    <main id="main" className="login-page">
      <div className="login-story">
        <Link href="/" className="brand">
          <PencilRuler /> Toko Alat Tulis
        </Link>
        <div>
          <span className="eyebrow">RUANG PENGELOLA</span>
          <h1>
            Di balik setiap
            <br />
            pesanan yang
            <br />
            <em>tersiapkan baik.</em>
          </h1>
          <p>Kelola katalog, temukan barang, dan layani pelanggan dari satu tempat.</p>
        </div>
        <span>DEMO FRONTEND · PAPUA</span>
      </div>
      <div className="login-form">
        <span className="eyebrow">SELAMAT DATANG</span>
        <h2>Masuk ke dashboard.</h2>
        <p className="muted">Masuk menggunakan akun pengelola toko.</p>
        <form aria-label="Login pengelola" onSubmit={(e) => e.preventDefault()}>
          <label>
            Email
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Kata sandi
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          <p className="notice" id="auth-pending">
            Login akun belum tersedia. Form ini belum terhubung ke autentikasi backend.
          </p>
          <button
            className="button primary wide"
            type="submit"
            disabled
            aria-describedby="auth-pending"
          >
            Masuk
          </button>
        </form>
        <div className="demo-access">
          <button
            type="button"
            className="button secondary wide"
            aria-expanded={demo}
            aria-controls="demo-login"
            onClick={() => setDemo(!demo)}
          >
            Coba dashboard demo
          </button>
          {demo && (
            <div id="demo-login">
              <h3>Akses demo</h3>
              <p className="fine-print">
                Pilih akun contoh untuk meninjau dashboard. Akses demo tidak menggunakan email atau
                kata sandi di atas.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await request("login", {
                      accountId: new FormData(e.currentTarget).get("accountId"),
                    });
                    router.push("/admin");
                    router.refresh();
                  } catch (err) {
                    setError((err as Error).message);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label>
                  Akun demo
                  <select name="accountId">
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} · {a.role === "owner" ? "Pemilik" : "Staf"}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="submit"
                  className="button primary wide"
                  disabled={busy || !accounts.length}
                >
                  {busy ? "Membuka…" : "Masuk demo"}
                  <ArrowRight size={17} />
                </button>
              </form>
            </div>
          )}
        </div>
        {error && (
          <p className="notice warning" role="alert">
            {error}
          </p>
        )}
        <p className="fine-print">
          Ini simulasi peran dengan data contoh. Gunakan hanya untuk meninjau frontend, tanpa data
          atau pembayaran nyata.
        </p>
        <Link href="/" className="text-link">
          ← Kembali ke toko
        </Link>
      </div>
    </main>
  );
}
