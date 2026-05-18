"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function TrackOrderPage() {
  const router = useRouter();
  const [ref, setRef] = useState("");

  function go(e: React.FormEvent) {
    e.preventDefault();
    if (!ref.trim()) return toast.error("Masukkan kode referensi");
    router.push(`/order/${ref.trim()}`);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold">Cek Pesanan</h1>
      <p className="mt-2 text-white/60">
        Masukkan kode referensi yang Anda terima saat melakukan order.
      </p>
      <form onSubmit={go} className="mt-6 space-y-3">
        <input
          className="input"
          placeholder="ORD-XXXX-XXXX"
          value={ref}
          onChange={(e) => setRef(e.target.value)}
        />
        <button className="btn-primary w-full">Cari</button>
      </form>
    </div>
  );
}
