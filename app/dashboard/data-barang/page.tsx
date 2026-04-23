"use client";

import { useEffect, useMemo, useState } from "react";

import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type ItemData = {
  id: string;
  kode: string;
  nama: string;
  kategori: string;
  stok: number;
  status: "Ready" | "Hampir Habis" | "Habis";
  createdAt?: Timestamp;
};

type FormState = {
  kode: string;
  nama: string;
  kategori: string;
  stok: string;
};

const initialForm: FormState = {
  kode: "",
  nama: "",
  kategori: "",
  stok: "",
};

function getStatusFromStock(stock: number): "Ready" | "Hampir Habis" | "Habis" {
  if (stock <= 0) return "Habis";
  if (stock <= 5) return "Hampir Habis";
  return "Ready";
}

export default function SparePartPage() {
  const [items, setItems] = useState<ItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemData | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const itemCollection = collection(db, "spareparts");

  const fetchItems = async () => {
    setLoading(true);
    setError("");

    try {
      const q = query(itemCollection, orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);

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
          createdAt: data.createdAt,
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
    fetchItems();
  }, []);

  const filteredData = useMemo(() => {
    const keyword = search.toLowerCase();

    return items.filter((item) => {
      return (
        item.kode.toLowerCase().includes(keyword) ||
        item.nama.toLowerCase().includes(keyword) ||
        item.kategori.toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword)
      );
    });
  }, [items, search]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingItem(null);
    setError("");
  };

  const openAddModal = () => {
    resetForm();
    setSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: ItemData) => {
    setEditingItem(item);
    setForm({
      kode: item.kode,
      nama: item.nama,
      kategori: item.kategori,
      stok: String(item.stok),
    });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (
      !form.kode.trim() ||
      !form.nama.trim() ||
      !form.kategori.trim() ||
      !form.stok.trim()
    ) {
      return "Semua field wajib diisi.";
    }

    const stokNumber = Number(form.stok);

    if (Number.isNaN(stokNumber) || stokNumber < 0) {
      return "Stok harus berupa angka 0 atau lebih.";
    }

    return "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationMessage = validateForm();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    setSaving(true);

    try {
      const stokNumber = Number(form.stok);

      const payload = {
        kode: form.kode.trim(),
        nama: form.nama.trim(),
        kategori: form.kategori.trim(),
        stok: stokNumber,
        status: getStatusFromStock(stokNumber),
      };

      if (editingItem) {
        const docRef = doc(db, "spareparts", editingItem.id);
        await updateDoc(docRef, payload);
        setSuccess("Data berhasil diperbarui.");
      } else {
        await addDoc(itemCollection, {
          ...payload,
          createdAt: Timestamp.now(),
        });
        setSuccess("Data berhasil ditambahkan.");
      }

      await fetchItems();
      closeModal();
    } catch (err) {
      console.error(err);
      setError("Gagal menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "Apakah kamu yakin ingin menghapus data ini?",
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      const docRef = doc(db, "spareparts", id);
      await deleteDoc(docRef);
      setSuccess("Data berhasil dihapus.");
      await fetchItems();
    } catch (err) {
      console.error(err);
      setError("Gagal menghapus data.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalItem = items.length;
  const readyCount = items.filter((item) => item.status === "Ready").length;
  const hampirHabisCount = items.filter(
    (item) => item.status === "Hampir Habis",
  ).length;
  const habisCount = items.filter((item) => item.status === "Habis").length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      <section className="relative p-4 md:p-6">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-10 top-10 h-40 w-40 rounded-full bg-pink-500/10 blur-3xl" />
          <div className="absolute right-12 top-24 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute bottom-16 left-1/3 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-block rounded-full border border-pink-400/30 bg-pink-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-pink-300">
                Data Stream
              </span>
              <h3 className="mt-4 bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-300 bg-clip-text text-xl font-bold text-transparent md:text-2xl">
                Data Registry
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Kelola seluruh data yang tersimpan di Firestore
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/10 px-3 py-2 text-slate-300 backdrop-blur-md">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari data..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent text-sm text-white placeholder:text-slate-400 outline-none"
                />
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02]"
              >
                <Plus size={18} />
                Tambah Data
              </button>
            </div>
          </div>

          {(error || success) && (
            <div className="mt-4 space-y-3">
              {error && (
                <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-2xl border border-green-400/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
                  {success}
                </div>
              )}
            </div>
          )}

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-2">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">
                    Kode
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">
                    Nama
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">
                    Kategori
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">
                    Stok
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-slate-300">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="rounded-2xl bg-black/10 px-4 py-8 text-center text-sm text-slate-400"
                    >
                      Memuat data...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="rounded-2xl bg-black/10 px-4 py-8 text-center text-sm text-slate-400"
                    >
                      Belum ada data.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr
                      key={item.id}
                      className="bg-black/10 backdrop-blur-md transition hover:bg-white/5"
                    >
                      <td className="rounded-l-2xl px-4 py-4 text-sm text-slate-200">
                        {item.kode}
                      </td>
                      <td className="px-4 py-4 text-sm font-medium text-white">
                        {item.nama}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-300">
                        {item.kategori}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-300">
                        {item.stok}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.status === "Ready"
                              ? "border border-green-400/30 bg-green-500/10 text-green-300"
                              : item.status === "Hampir Habis"
                                ? "border border-yellow-400/30 bg-yellow-500/10 text-yellow-300"
                                : "border border-red-400/30 bg-red-500/10 text-red-300"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="rounded-r-2xl px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-2 text-cyan-300 transition hover:bg-cyan-500/20"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            disabled={deletingId === item.id}
                            className="rounded-xl border border-red-400/20 bg-red-500/10 p-2 text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-sm text-slate-400">Total Data</p>
              <h4 className="mt-2 text-2xl font-bold text-white">
                {totalItem}
              </h4>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-sm text-slate-400">Ready</p>
              <h4 className="mt-2 text-2xl font-bold text-green-400">
                {readyCount}
              </h4>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-sm text-slate-400">Hampir Habis</p>
              <h4 className="mt-2 text-2xl font-bold text-yellow-400">
                {hampirHabisCount}
              </h4>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-sm text-slate-400">Habis</p>
              <h4 className="mt-2 text-2xl font-bold text-red-400">
                {habisCount}
              </h4>
            </div>
          </div>
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090611]/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#120f2c]/95 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h3 className="bg-gradient-to-r from-pink-400 to-cyan-300 bg-clip-text text-lg font-bold text-transparent">
                  {editingItem ? "Edit Data" : "Tambah Data"}
                </h3>
                <p className="text-sm text-slate-400">
                  Isi data dengan lengkap
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Kode
                  </label>
                  <input
                    type="text"
                    value={form.kode}
                    onChange={(e) => handleChange("kode", e.target.value)}
                    placeholder="Contoh: NV-001"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Nama
                  </label>
                  <input
                    type="text"
                    value={form.nama}
                    onChange={(e) => handleChange("nama", e.target.value)}
                    placeholder="Masukkan nama"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={form.kategori}
                    onChange={(e) => handleChange("kategori", e.target.value)}
                    placeholder="Contoh: Device / Liquid / Accessories"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Stok
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stok}
                    onChange={(e) => handleChange("stok", e.target.value)}
                    placeholder="Masukkan stok"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.01] disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingItem
                      ? "Update Data"
                      : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
