"use client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";

export default function DeleteProductBtn({ id }: { id: string }) {
  const router = useRouter();
  async function del() {
    if (!confirm("Hapus produk ini? Stok terkait juga akan ikut terhapus.")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Produk dihapus");
      router.refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Gagal menghapus");
    }
  }
  return (
    <button
      onClick={del}
      className="rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
    >
      <Trash2 className="inline h-3.5 w-3.5" /> Hapus
    </button>
  );
}
