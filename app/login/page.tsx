// app/login/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (err: any) {
      if (err.code === "auth/invalid-credential") {
        setError("Email atau password tidak valid.");
      } else if (err.code === "auth/user-not-found") {
        setError("User tidak ditemukan.");
      } else if (err.code === "auth/wrong-password") {
        setError("Password salah.");
      } else {
        setError("Terjadi kesalahan saat login.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl md:grid-cols-2">
          <div className="hidden bg-gradient-to-br from-[#1a103d] via-[#2b145e] to-[#111827] p-10 text-white md:flex md:flex-col md:justify-between">
            <div>
              <span className="inline-block rounded-full border border-pink-400/30 bg-pink-500/10 px-4 py-1 text-sm text-pink-300">
                NICHO VAPOR
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-wide">
                Selamat datang kembali
              </h1>
              <p className="mt-4 text-slate-300">
                Masuk ke sistem dengan nuansa vapor futuristik untuk mengelola
                data secara lebih modern, cepat, dan terstruktur.
              </p>
            </div>
          </div>

          <div className="bg-black/10 p-8 md:p-12">
            <div className="mx-auto w-full max-w-md">
              <h2 className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-300 bg-clip-text text-3xl font-bold text-transparent">
                Login
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Silakan masuk menggunakan akun yang sudah terdaftar.
              </p>

              <form onSubmit={handleLogin} className="mt-8 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="Masukkan email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Masukkan password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 pr-24 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-white/10 bg-white/10 px-3 py-1 text-sm text-slate-200 transition hover:bg-white/20"
                    >
                      {showPassword ? "Tutup" : "Lihat"}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Sedang login..." : "Login"}
                </button>
              </form>

              <div className="mt-8">
                <Link
                  href="/"
                  className="text-sm font-medium text-cyan-300 hover:text-cyan-200 hover:underline"
                >
                  ← Kembali ke halaman utama
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
