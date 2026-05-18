"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ShoppingCart, Loader2 } from "lucide-react";

export default function BuyForm({
  productId,
  productName,
  price,
  outOfStock
}: {
  productId: string;
  productName: string;
  price: number;
  outOfStock: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return toast.error("Email wajib diisi untuk pengiriman produk");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          customerEmail: email,
          customerName: name
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat order");
      toast.success("Order dibuat, lanjutkan pembayaran...");
      router.push(`/order/${data.reference}`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="mb-1 block text-sm text-white/70">Email *</label>
        <input
          type="email"
          required
          className="input"
          placeholder="email@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <p className="mt-1 text-xs text-white/40">
          Produk akan dikirim ke email ini.
        </p>
      </div>
      <div>
        <label className="mb-1 block text-sm text-white/70">Nama (opsional)</label>
        <input
          type="text"
          className="input"
          placeholder="Nama Anda"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={loading || outOfStock}
        className="btn-primary w-full text-base"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <ShoppingCart className="h-5 w-5" />
        )}
        {outOfStock ? "Stok Habis" : `Beli ${productName}`}
      </button>
      {!outOfStock && (
        <p className="text-center text-xs text-white/40">
          Pembayaran via QRIS - semua e-wallet & m-banking
        </p>
      )}
    </form>
  );
}
