"use client";

import { useEffect, useMemo, useState } from "react";

import { AlertTriangle, Cpu, ShieldCheck, XCircle } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

type ItemData = {
  id: string;
  kode: string;
  nama: string;
  kategori: string;
  stok: number;
  status: "Ready" | "Hampir Habis" | "Habis";
};

function getStatusFromStock(stock: number): "Ready" | "Hampir Habis" | "Habis" {
  if (stock <= 0) return "Habis";
  if (stock <= 5) return "Hampir Habis";
  return "Ready";
}

export default function DashboardPage() {
  const [items, setItems] = useState<ItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const snapshot = await getDocs(collection(db, "spareparts"));

      const result: ItemData[] = snapshot.docs.map((item) => {
        const data = item.data();

        return {
          id: item.id,
          kode: data.kode ?? "",
          nama: data.nama ?? "",
          kategori: data.kategori ?? "",
          stok: Number(data.stok ?? 0),
          status:
            data.status === "Tersedia"
              ? "Ready"
              : data.status === "Menipis"
                ? "Hampir Habis"
                : data.status === "Habis"
                  ? "Habis"
                  : data.status === "Ready"
                    ? "Ready"
                    : data.status === "Hampir Habis"
                      ? "Hampir Habis"
                      : data.status === "Habis"
                        ? "Habis"
                        : getStatusFromStock(Number(data.stok ?? 0)),
        };
      });

      setItems(result);
    } catch (err) {
      console.error(err);
      setError("Gagal mengambil data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalData = items.length;
  const readyCount = items.filter((item) => item.status === "Ready").length;
  const hampirHabisCount = items.filter(
    (item) => item.status === "Hampir Habis",
  ).length;
  const habisCount = items.filter((item) => item.status === "Habis").length;

  const alertItems = useMemo(() => {
    return items
      .filter(
        (item) => item.status === "Hampir Habis" || item.status === "Habis",
      )
      .sort((a, b) => a.stok - b.stok);
  }, [items]);

  const latestItems = useMemo(() => {
    return [...items].slice(0, 5);
  }, [items]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      <section className="relative p-4 md:p-6">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-10 top-10 h-40 w-40 rounded-full bg-pink-500/10 blur-3xl" />
          <div className="absolute right-10 top-24 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute bottom-10 left-1/3 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="relative z-10">
          {error && (
            <div className="mb-6 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 backdrop-blur-md">
              {error}
            </div>
          )}

          <div className="mb-6">
            <span className="inline-block rounded-full border border-pink-400/30 bg-pink-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-pink-300">
              Overview
            </span>
            <h1 className="mt-4 bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-300 bg-clip-text text-3xl font-extrabold tracking-wide text-transparent md:text-5xl">
              NICHO VAPOR DASHBOARD
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
              Ringkasan data, stok, dan aktivitas terbaru dalam satu tampilan.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400">Total Data</p>
                  <h3 className="mt-2 text-3xl font-bold text-white">
                    {loading ? "..." : totalData}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Jumlah seluruh data dalam sistem
                  </p>
                </div>
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-300">
                  <Cpu size={22} />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400">Ready</p>
                  <h3 className="mt-2 text-3xl font-bold text-green-400">
                    {loading ? "..." : readyCount}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Data dengan stok aman
                  </p>
                </div>
                <div className="rounded-2xl border border-green-400/20 bg-green-400/10 p-3 text-green-300">
                  <ShieldCheck size={22} />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400">Hampir Habis</p>
                  <h3 className="mt-2 text-3xl font-bold text-yellow-400">
                    {loading ? "..." : hampirHabisCount}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Data yang perlu diperhatikan
                  </p>
                </div>
                <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-3 text-yellow-300">
                  <AlertTriangle size={22} />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400">Habis</p>
                  <h3 className="mt-2 text-3xl font-bold text-red-400">
                    {loading ? "..." : habisCount}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Data yang perlu segera ditambah
                  </p>
                </div>
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-3 text-red-300">
                  <XCircle size={22} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
              <h3 className="bg-gradient-to-r from-pink-300 to-cyan-300 bg-clip-text text-xl font-bold text-transparent">
                Stok Perlu Perhatian
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Data dengan status hampir habis atau habis
              </p>

              <div className="mt-6 space-y-4">
                {loading ? (
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-400">
                    Memuat data...
                  </div>
                ) : alertItems.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-400">
                    Tidak ada data yang perlu diperhatikan.
                  </div>
                ) : (
                  alertItems.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-black/10 p-4 transition hover:border-pink-400/30 hover:bg-white/5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-white">
                            {item.nama}
                          </h4>
                          <p className="mt-1 text-sm text-slate-400">
                            Kode: {item.kode}
                          </p>
                          <p className="text-sm text-slate-400">
                            Kategori: {item.kategori}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            item.status === "Habis"
                              ? "border border-red-400/30 bg-red-500/10 text-red-300"
                              : "border border-yellow-400/30 bg-yellow-500/10 text-yellow-300"
                          }`}
                        >
                          {item.status} · {item.stok}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
              <h3 className="bg-gradient-to-r from-cyan-300 to-pink-300 bg-clip-text text-xl font-bold text-transparent">
                Data Terbaru
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Ringkasan data terbaru dalam sistem
              </p>

              <div className="mt-6 space-y-4">
                {loading ? (
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-400">
                    Memuat data...
                  </div>
                ) : latestItems.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-400">
                    Belum ada data.
                  </div>
                ) : (
                  latestItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-black/10 p-4 transition hover:border-cyan-400/30 hover:bg-white/5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-white">
                            {item.nama}
                          </h4>
                          <p className="mt-1 text-sm text-slate-400">
                            Kode: {item.kode}
                          </p>
                          <p className="text-sm text-slate-400">
                            Kategori: {item.kategori}
                          </p>
                        </div>

                        <div className="text-right">
                          <span
                            className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              item.status === "Ready"
                                ? "border border-green-400/30 bg-green-500/10 text-green-300"
                                : item.status === "Hampir Habis"
                                  ? "border border-yellow-400/30 bg-yellow-500/10 text-yellow-300"
                                  : "border border-red-400/30 bg-red-500/10 text-red-300"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
