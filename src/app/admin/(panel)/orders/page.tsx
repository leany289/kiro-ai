import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatIDR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrders({
  searchParams
}: {
  searchParams: { status?: string };
}) {
  const where = searchParams.status ? { status: searchParams.status } : {};
  const orders = await prisma.order.findMany({
    where,
    include: { product: true },
    orderBy: { createdAt: "desc" },
    take: 200
  });

  const statuses = ["", "PENDING", "PAID", "DELIVERED", "EXPIRED", "FAILED"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Pesanan</h1>
          <p className="mt-1 text-white/60">{orders.length} pesanan</p>
        </div>
        <div className="flex gap-2">
          {statuses.map((s) => (
            <Link
              key={s || "ALL"}
              href={s ? `/admin/orders?status=${s}` : "/admin/orders"}
              className={`rounded-lg px-3 py-1.5 text-xs ${
                (searchParams.status || "") === s
                  ? "bg-brand-500/30 text-white"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              {s || "Semua"}
            </Link>
          ))}
        </div>
      </div>

      <div className="card overflow-x-auto">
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
            {orders.map((o) => (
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
                  <Status s={o.status} />
                </td>
                <td className="px-3 py-2 text-white/50">{formatDate(o.createdAt)}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-white/40">
                  Tidak ada pesanan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Status({ s }: { s: string }) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-500/15 text-amber-300",
    PAID: "bg-emerald-500/15 text-emerald-300",
    DELIVERED: "bg-emerald-500/15 text-emerald-300",
    EXPIRED: "bg-white/10 text-white/60",
    FAILED: "bg-rose-500/15 text-rose-300"
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${map[s] || ""}`}>
      {s}
    </span>
  );
}
