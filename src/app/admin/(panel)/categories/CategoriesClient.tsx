"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";

type Cat = { id: string; name: string; slug: string; productCount: number };

export default function CategoriesClient({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug: slug || slugify(name) })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal");
      toast.success("Kategori ditambahkan");
      setName("");
      setSlug("");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function del(id: string) {
    if (!confirm("Hapus kategori? Produk dengan kategori ini akan tetap ada tetapi perlu di-reassign.")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Dihapus");
      router.refresh();
    } else {
      const d = await res.json();
      toast.error(d.error || "Gagal");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={add} className="card space-y-3">
        <h2 className="font-semibold">Tambah Kategori</h2>
        <input
          required
          placeholder="Nama"
          className="input"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slug) setSlug(slugify(e.target.value));
          }}
        />
        <input
          required
          placeholder="slug-url"
          className="input"
          value={slug}
          onChange={(e) => setSlug(slugify(e.target.value))}
        />
        <button disabled={loading} className="btn-primary w-full">
          <Plus className="h-4 w-4" /> Tambah
        </button>
      </form>

      <div className="card lg:col-span-2">
        <h2 className="mb-4 font-semibold">Daftar Kategori</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-white/50">
            <tr>
              <th className="px-3 py-2">Nama</th>
              <th className="px-3 py-2">Slug</th>
              <th className="px-3 py-2">Produk</th>
              <th className="px-3 py-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-t border-white/5">
                <td className="px-3 py-2">{c.name}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.slug}</td>
                <td className="px-3 py-2">{c.productCount}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => del(c.id)}
                    className="rounded-lg bg-rose-500/10 px-3 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
                    disabled={c.productCount > 0}
                    title={c.productCount > 0 ? "Hapus produk dulu" : ""}
                  >
                    <Trash2 className="inline h-3 w-3" /> Hapus
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-white/40">
                  Belum ada kategori.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
