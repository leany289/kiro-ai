"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";

type Product = { id: string; name: string; available: number };
type Stock = {
  id: string;
  content: string;
  used: boolean;
  orderId: string | null;
  createdAt: string;
};

export default function InventoryClient({
  products,
  selectedId,
  stocks
}: {
  products: Product[];
  selectedId: string;
  stocks: Stock[];
}) {
  const router = useRouter();
  const [bulk, setBulk] = useState("");
  const [loading, setLoading] = useState(false);

  function selectProduct(id: string) {
    router.push(`/admin/inventory?product=${id}`);
  }

  async function addBulk(e: React.FormEvent) {
    e.preventDefault();
    if (!bulk.trim()) return;
    const items = bulk.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: selectedId, items })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal");
      toast.success(`${d.created} stok ditambahkan`);
      setBulk("");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function delStock(id: string) {
    if (!confirm("Hapus item stok ini?")) return;
    const res = await fetch(`/api/admin/stock/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Dihapus");
      router.refresh();
    } else {
      const d = await res.json();
      toast.error(d.error || "Gagal");
    }
  }

  const selected = products.find((p) => p.id === selectedId);

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="card max-h-[600px] overflow-y-auto">
        <h3 className="mb-3 text-sm font-semibold text-white/80">Pilih Produk</h3>
        <div className="space-y-1">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => selectProduct(p.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                p.id === selectedId
                  ? "bg-brand-500/20 text-white"
                  : "text-white/70 hover:bg-white/5"
              }`}
            >
              <span className="line-clamp-1">{p.name}</span>
              <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-xs">
                {p.available}
              </span>
            </button>
          ))}
        </div>
      </aside>

      <div className="space-y-6">
        {selected && (
          <form onSubmit={addBulk} className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Tambah Stok untuk: {selected.name}</h2>
              <span className="text-xs text-white/50">
                Tersedia saat ini: {selected.available}
              </span>
            </div>
            <p className="text-xs text-white/50">
              Masukkan satu kode/akun per baris. Tiap baris akan menjadi 1 unit
              stok yang dikirim ke pembeli berikutnya.
            </p>
            <textarea
              rows={6}
              className="input font-mono"
              placeholder="LICENSE-001-XXX&#10;email@netflix.com:password&#10;account.url|user|pass"
              value={bulk}
              onChange={(e) => setBulk(e.target.value)}
            />
            <button disabled={loading || !selectedId} className="btn-primary">
              <Plus className="h-4 w-4" /> Tambah ke Inventory
            </button>
          </form>
        )}

        <div className="card">
          <h2 className="mb-3 font-semibold">Daftar Stok ({stocks.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-white/50">
                <tr>
                  <th className="px-3 py-2">Konten</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Dibuat</th>
                  <th className="px-3 py-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {stocks.map((s) => (
                  <tr key={s.id} className="border-t border-white/5">
                    <td className="px-3 py-2 font-mono text-xs">
                      <span className="break-all">{s.content}</span>
                    </td>
                    <td className="px-3 py-2">
                      {s.used ? (
                        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-xs text-rose-300">
                          Terpakai
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">
                          Tersedia
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-white/50">
                      {new Date(s.createdAt).toLocaleString("id-ID")}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {!s.used && (
                        <button
                          onClick={() => delStock(s.id)}
                          className="rounded-lg bg-rose-500/10 px-3 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="inline h-3 w-3" /> Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {stocks.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-white/40">
                      Belum ada stok.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
