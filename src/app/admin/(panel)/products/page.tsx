import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatIDR } from "@/lib/utils";
import { Plus, Edit2, Package } from "lucide-react";
import DeleteProductBtn from "./DeleteProductBtn";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      _count: { select: { stockItems: { where: { used: false } } } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Produk</h1>
          <p className="mt-1 text-white/60">{products.length} produk total</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Tambah Produk
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-white/50">
            <tr>
              <th className="px-3 py-2">Produk</th>
              <th className="px-3 py-2">Kategori</th>
              <th className="px-3 py-2">Harga</th>
              <th className="px-3 py-2">Stok</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-white/5">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-white/40">{p.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">{p.category.name}</td>
                <td className="px-3 py-3">{formatIDR(p.price)}</td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-xs">
                    <Package className="h-3 w-3" />
                    {p._count.stockItems}
                  </span>
                </td>
                <td className="px-3 py-3">
                  {p.active ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">Aktif</span>
                  ) : (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">Nonaktif</span>
                  )}
                  {p.featured && (
                    <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-300">Featured</span>
                  )}
                </td>
                <td className="px-3 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="rounded-lg bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10"
                    >
                      <Edit2 className="inline h-3.5 w-3.5" /> Edit
                    </Link>
                    <DeleteProductBtn id={p.id} />
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-white/40">
                  Belum ada produk.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
