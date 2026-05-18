"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Save, Loader2 } from "lucide-react";

type Cat = { id: string; name: string };
type ProductInput = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  image: string;
  rating: number;
  featured: boolean;
  active: boolean;
  categoryId: string;
};

export default function ProductForm({
  categories,
  product
}: {
  categories: Cat[];
  product?: ProductInput;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>(
    product || {
      name: "",
      slug: "",
      description: "",
      price: 0,
      originalPrice: null,
      image: "",
      rating: 4.8,
      featured: false,
      active: true,
      categoryId: categories[0]?.id || ""
    }
  );
  const [loading, setLoading] = useState(false);

  function update<K extends keyof ProductInput>(k: K, v: ProductInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const url = form.id
        ? `/api/admin/products/${form.id}`
        : "/api/admin/products";
      const method = form.id ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal menyimpan");
      toast.success("Produk tersimpan");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="card space-y-4 lg:col-span-2">
        <div>
          <label className="mb-1 block text-sm text-white/70">Nama Produk *</label>
          <input
            required
            className="input"
            value={form.name}
            onChange={(e) => {
              update("name", e.target.value);
              if (!form.id) update("slug", slugify(e.target.value));
            }}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">Slug *</label>
          <input
            required
            className="input"
            value={form.slug}
            onChange={(e) => update("slug", slugify(e.target.value))}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">Deskripsi *</label>
          <textarea
            required
            rows={5}
            className="input"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">URL Gambar *</label>
          <input
            required
            type="url"
            className="input"
            placeholder="https://..."
            value={form.image}
            onChange={(e) => update("image", e.target.value)}
          />
          {form.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.image}
              alt="preview"
              className="mt-2 h-32 w-32 rounded-xl object-cover"
            />
          )}
        </div>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="mb-1 block text-sm text-white/70">Kategori *</label>
          <select
            required
            className="input"
            value={form.categoryId}
            onChange={(e) => update("categoryId", e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">Harga (Rp) *</label>
          <input
            required
            type="number"
            min={0}
            className="input"
            value={form.price}
            onChange={(e) => update("price", parseInt(e.target.value || "0", 10))}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">Harga coret (opsional)</label>
          <input
            type="number"
            min={0}
            className="input"
            value={form.originalPrice ?? ""}
            onChange={(e) =>
              update(
                "originalPrice",
                e.target.value ? parseInt(e.target.value, 10) : null
              )
            }
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">Rating</label>
          <input
            type="number"
            min={0}
            max={5}
            step={0.1}
            className="input"
            value={form.rating}
            onChange={(e) => update("rating", parseFloat(e.target.value || "0"))}
          />
        </div>
        <div className="flex items-center gap-3">
          <input
            id="featured"
            type="checkbox"
            checked={form.featured}
            onChange={(e) => update("featured", e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="featured" className="text-sm">
            Tampilkan sebagai featured di landing
          </label>
        </div>
        <div className="flex items-center gap-3">
          <input
            id="active"
            type="checkbox"
            checked={form.active}
            onChange={(e) => update("active", e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="active" className="text-sm">Aktif (terlihat di toko)</label>
        </div>
        <button disabled={loading} className="btn-primary w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan Produk
        </button>
      </div>
    </form>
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
