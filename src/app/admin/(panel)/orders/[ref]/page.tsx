import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatIDR, formatDate } from "@/lib/utils";
import Link from "next/link";
import OrderActions from "./OrderActions";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({
  params
}: {
  params: { ref: string };
}) {
  const order = await prisma.order.findUnique({
    where: { reference: params.ref },
    include: { product: true, deliveredItems: true }
  });
  if (!order) return notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-sm text-brand-300 hover:text-brand-200">
        ← Kembali ke daftar pesanan
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Detail Pesanan</h1>
          <p className="mt-1 font-mono text-sm text-white/60">{order.reference}</p>
        </div>
        <OrderActions
          reference={order.reference}
          status={order.status}
          alreadyDelivered={order.deliveredItems.length > 0}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2 space-y-3">
          <h2 className="font-semibold">Produk</h2>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={order.product.image} className="h-16 w-16 rounded-xl object-cover" alt="" />
            <div>
              <div className="font-medium">{order.product.name}</div>
              <div className="text-sm text-white/50">Harga: {formatIDR(order.amount)}</div>
            </div>
          </div>
          <hr className="border-white/10" />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <Info l="Nama" v={order.customerName || "-"} />
            <Info l="Email" v={order.customerEmail} />
            <Info l="Total Bayar (unik)" v={formatIDR(order.uniqueAmount)} />
            <Info l="Status" v={order.status} />
            <Info l="Dibuat" v={formatDate(order.createdAt)} />
            <Info l="Kadaluarsa" v={formatDate(order.expiresAt)} />
            {order.paidAt && <Info l="Dibayar" v={formatDate(order.paidAt)} />}
          </div>
        </div>
        <div className="card space-y-3">
          <h2 className="font-semibold">Produk Terkirim</h2>
          {order.deliveredItems.length === 0 ? (
            <p className="text-sm text-white/50">Belum ada produk terkirim.</p>
          ) : (
            <ul className="space-y-2">
              {order.deliveredItems.map((d) => (
                <li
                  key={d.id}
                  className="break-all rounded-lg bg-black/30 px-3 py-2 font-mono text-xs"
                >
                  {d.content}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ l, v }: { l: string; v: string }) {
  return (
    <div>
      <div className="text-xs text-white/40">{l}</div>
      <div>{v}</div>
    </div>
  );
}
