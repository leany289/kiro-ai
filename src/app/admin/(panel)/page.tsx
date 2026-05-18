import { prisma } from "@/lib/db";
import { formatIDR, formatDate } from "@/lib/utils";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  DollarSign,
  Boxes,
  TrendingUp
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [totalProducts, totalOrders, paidOrders, totalStock, recentOrders] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.findMany({
        where: { status: { in: ["DELIVERED", "PAID"] } },
        select: { amount: true }
      }),
      prisma.stockItem.count({ where: { used: false } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { product: true }
      })
    ]);

  const revenue = paidOrders.reduce((s, o) => s + o.amount, 0);

  const stats = [
    { label: "Total Produk", value: totalProducts.toString(), icon: Package, color: "from-blue-500 to-cyan-500" },
    { label: "Total Pesanan", value: totalOrders.toString(), icon: ShoppingBag, color: "from-purple-500 to-pink-500" },
    { label: "Pendapatan", value: formatIDR(revenue), icon: DollarSign, color: "from-emerald-500 to-teal-500" },
    { label: "Stok Tersedia", value: totalStock.toString(), icon: Boxes, color: "from-orange-500 to-rose-500" }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-1 text-white/60">Ringkasan aktivitas toko Anda</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${s.color}`}>
              <s.icon className="h-5 w-5 text-white" />
            </div>
            <div className="mt-4 text-sm text-white/50">{s.label}</div>
            <div className="text-2xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">
            <TrendingUp className="mr-2 inline h-4 w-4" />
            Pesanan Terbaru
          </h2>
          <Link href="/admin/orders" className="text-sm text-brand-300 hover:text-brand-200">
            Lihat semua →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-white/50">
              <tr>
                <th className="px-3 py-2">Referensi</th>
                <th className="px-3 py-2">Produk</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-t border-white/5">
                  <td className="px-3 py-2 font-mono text-xs">
                    <Link href={`/admin/orders/${o.reference}`} className="text-brand-300 hover:text-brand-200">
                      {o.reference}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{o.product.name}</td>
                  <td className="px-3 py-2">{o.customerEmail}</td>
                  <td className="px-3 py-2">{formatIDR(o.uniqueAmount)}</td>
                  <td className="px-3 py-2">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-3 py-2 text-white/50">
                    {formatDate(o.createdAt)}
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-white/40">
                    Belum ada pesanan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-500/15 text-amber-300",
    PAID: "bg-emerald-500/15 text-emerald-300",
    DELIVERED: "bg-emerald-500/15 text-emerald-300",
    EXPIRED: "bg-white/10 text-white/60",
    FAILED: "bg-rose-500/15 text-rose-300"
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${map[status] || ""}`}>
      {status}
    </span>
  );
}
