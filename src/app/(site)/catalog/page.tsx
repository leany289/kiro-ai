import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const categories = await prisma.category.findMany({
    include: {
      products: {
        where: { active: true },
        include: {
          stockItems: { where: { used: false }, select: { id: true } }
        },
        take: 4
      },
      _count: { select: { products: true } }
    },
    orderBy: { name: "asc" }
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Katalog Produk</h1>
        <p className="mt-2 text-white/60">
          Jelajahi koleksi aplikasi premium berdasarkan kategori
        </p>
      </div>

      <div className="space-y-12">
        {categories.map((cat) => (
          <section key={cat.id}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{cat.name}</h2>
                <p className="text-sm text-white/50">
                  {cat._count.products} produk tersedia
                </p>
              </div>
              <Link
                href={`/products?category=${cat.slug}`}
                className="text-sm text-brand-300 hover:text-brand-200"
              >
                Lihat semua →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {cat.products.length === 0 ? (
                <p className="text-sm text-white/40">Belum ada produk.</p>
              ) : (
                cat.products.map((p) => {
                  const stock = p.stockItems.length;
                  return (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      className="group flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-brand-400/40 hover:bg-white/[0.06]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-20 w-20 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <h3 className="line-clamp-2 text-sm font-semibold">
                            {p.name}
                          </h3>
                          <div className="mt-1 text-xs text-white/40">
                            Stok: {stock}
                          </div>
                        </div>
                        <div className="text-sm font-bold text-gradient">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0
                          }).format(p.price)}
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
