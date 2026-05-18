"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, Copy, RefreshCw, XCircle } from "lucide-react";
import { formatIDR } from "@/lib/utils";

type Order = {
  reference: string;
  status: string;
  amount: number;
  uniqueAmount: number;
  qrisImage: string | null;
  qrisString: string | null;
  expiresAt: string;
  createdAt: string;
  customerEmail: string;
  product: { name: string; image: string; category: string };
  deliveredItems: { content: string }[];
};

export default function OrderClient({ order: initial }: { order: Order }) {
  const [order, setOrder] = useState(initial);
  const [now, setNow] = useState(Date.now());
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!polling) return;
    if (order.status === "DELIVERED" || order.status === "PAID") return;
    if (order.status === "EXPIRED" || order.status === "FAILED") return;

    const t = setInterval(async () => {
      const res = await fetch(`/api/orders/${order.reference}/status`, {
        cache: "no-store"
      });
      if (res.ok) {
        const data = await res.json();
        setOrder((o) => ({ ...o, ...data }));
        if (data.status === "DELIVERED") {
          toast.success("Pembayaran berhasil! Produk dikirim.");
          setPolling(false);
        }
      }
    }, 5000);
    return () => clearInterval(t);
  }, [polling, order.status, order.reference]);

  const remaining = Math.max(
    0,
    Math.floor((new Date(order.expiresAt).getTime() - now) / 1000)
  );
  const mm = Math.floor(remaining / 60).toString().padStart(2, "0");
  const ss = (remaining % 60).toString().padStart(2, "0");

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Disalin!");
  }

  const isPending = order.status === "PENDING";
  const isDelivered = order.status === "DELIVERED" || order.status === "PAID";
  const isFailed = order.status === "EXPIRED" || order.status === "FAILED";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Detail Pesanan</h1>
        <p className="mt-2 text-sm text-white/60">
          Referensi: <span className="font-mono text-brand-300">{order.reference}</span>
        </p>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 border-b border-white/10 pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={order.product.image}
            alt={order.product.name}
            className="h-16 w-16 rounded-xl object-cover"
          />
          <div className="flex-1">
            <div className="text-xs text-white/50">{order.product.category}</div>
            <div className="font-semibold">{order.product.name}</div>
            <div className="text-sm text-white/60">{order.customerEmail}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/50">Total</div>
            <div className="text-lg font-bold text-gradient">
              {formatIDR(order.uniqueAmount)}
            </div>
            <div className="text-xs text-white/40">
              (harga: {formatIDR(order.amount)})
            </div>
          </div>
        </div>

        {/* PENDING */}
        {isPending && (
          <div className="pt-6">
            <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2 text-amber-300">
              <Clock className="h-4 w-4" />
              Menunggu pembayaran - sisa waktu {mm}:{ss}
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="flex flex-col items-center">
                {order.qrisImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={order.qrisImage}
                    alt="QRIS"
                    className="rounded-2xl border border-white/10 bg-white p-2"
                  />
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-white/50">
                    QRIS tidak tersedia
                  </div>
                )}
                <p className="mt-3 text-xs text-white/50">
                  Scan QRIS dengan aplikasi e-wallet / m-banking Anda
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <h3 className="font-semibold">Cara Pembayaran</h3>
                <ol className="list-decimal space-y-1 pl-5 text-white/70">
                  <li>Buka aplikasi e-wallet (GoPay, OVO, DANA, ShopeePay) atau m-banking.</li>
                  <li>Pilih menu Bayar/Scan QRIS.</li>
                  <li>Scan kode QRIS di samping.</li>
                  <li>
                    PASTIKAN nominal sama persis:{" "}
                    <strong className="text-white">
                      {formatIDR(order.uniqueAmount)}
                    </strong>
                  </li>
                  <li>Selesaikan pembayaran.</li>
                  <li>Produk akan otomatis dikirim ke email Anda.</li>
                </ol>

                <button
                  className="btn-ghost w-full"
                  onClick={() => copy(order.qrisString || "")}
                  disabled={!order.qrisString}
                >
                  <Copy className="h-4 w-4" /> Salin kode QRIS
                </button>

                <button
                  className="btn-ghost w-full"
                  onClick={async () => {
                    const res = await fetch(
                      `/api/orders/${order.reference}/status?force=1`,
                      { cache: "no-store" }
                    );
                    const d = await res.json();
                    setOrder((o) => ({ ...o, ...d }));
                    toast.success("Status diperbarui");
                  }}
                >
                  <RefreshCw className="h-4 w-4" /> Cek status
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DELIVERED */}
        {isDelivered && (
          <div className="pt-6">
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-semibold">Pembayaran berhasil!</span>
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="mb-3 font-semibold">Produk Anda:</h3>
              {order.deliveredItems.length === 0 ? (
                <p className="text-sm text-white/60">
                  Sedang memproses pengiriman...
                </p>
              ) : (
                <ul className="space-y-2">
                  {order.deliveredItems.map((d, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-lg bg-black/30 px-3 py-2 font-mono text-sm"
                    >
                      <span className="break-all">{d.content}</span>
                      <button
                        className="ml-3 rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/20"
                        onClick={() => copy(d.content)}
                      >
                        Salin
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-xs text-white/50">
                Salinan produk juga sudah dikirim ke email{" "}
                <strong>{order.customerEmail}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* FAILED */}
        {isFailed && (
          <div className="pt-6">
            <div className="flex items-center justify-center gap-2 rounded-xl bg-rose-500/10 px-4 py-3 text-rose-300">
              <XCircle className="h-5 w-5" />
              <span className="font-semibold">
                Order {order.status === "EXPIRED" ? "kadaluarsa" : "gagal"}.
              </span>
            </div>
            <p className="mt-3 text-center text-sm text-white/60">
              Silakan buat pesanan baru jika ingin melanjutkan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
