"use client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CheckCircle2, XCircle } from "lucide-react";

export default function OrderActions({
  reference,
  status,
  alreadyDelivered
}: {
  reference: string;
  status: string;
  alreadyDelivered: boolean;
}) {
  const router = useRouter();

  async function markPaid() {
    if (!confirm("Tandai pesanan ini sebagai LUNAS dan kirim produk?")) return;
    const res = await fetch(`/api/admin/orders/${reference}/mark-paid`, { method: "POST" });
    const d = await res.json();
    if (res.ok) {
      toast.success("Pesanan ditandai lunas dan produk dikirim");
      router.refresh();
    } else toast.error(d.error || "Gagal");
  }

  async function cancel() {
    if (!confirm("Batalkan pesanan ini?")) return;
    const res = await fetch(`/api/admin/orders/${reference}/cancel`, { method: "POST" });
    const d = await res.json();
    if (res.ok) {
      toast.success("Pesanan dibatalkan");
      router.refresh();
    } else toast.error(d.error || "Gagal");
  }

  return (
    <div className="flex gap-2">
      {!alreadyDelivered && status !== "DELIVERED" && (
        <button onClick={markPaid} className="btn-primary">
          <CheckCircle2 className="h-4 w-4" />
          Tandai Lunas & Kirim
        </button>
      )}
      {status === "PENDING" && (
        <button onClick={cancel} className="btn-ghost">
          <XCircle className="h-4 w-4" /> Batalkan
        </button>
      )}
    </div>
  );
}
