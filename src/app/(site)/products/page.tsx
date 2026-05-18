import Link from "next/link";
import { prisma } from "@/lib/db";
import ProductCard from "@/components/site/ProductCard";

export const dynamic = "force-dynamic";

type SP = { category?: string; q?: string; sort?: string; featured?: string };

export default async function ProductsPage({
  searchParams
}: {
  searchParams: SP;
}) {
  const where: Record<string, unknown> = { active: true };
  if (searchParams.category) {
    where.category = { slug: searchParams.category };
  }
  if (searchParams.q) {
    where.OR = [
      { name: { contains: searchParams.q } },
      { description: { contains: searchParams.q } }
    ];
  }
  if (searchParams.featured) {
    where.featured = true;
  }

  let orderBy: Record<string, string> = { createdAt: "desc" };
  if (searchParams.sort === "price-asc") orderBy = { price: "asc" };
  if (searchParams.sort === "price-desc") orderBy = { price: "desc" };
  if (searchParams.sort === "rating") orderBy = { rating: "desc" };

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        stockItems: { where: { used: false }, select: { id: true } }
      },
      orderBy
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } })
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Semua Produk</h1>
          <p className="mt-1 text-white/60">
            {products.length} produk tersedia
          </p>
        </div>
        <form className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={searchParams.q || ""}
            placeholder="Cari produk..."
            className="input min-w-0 sm:w-64"
          />
          <select
            name="sort"
            defaultValue={searchParams.sort || ""}
            className="input w-40"
          >
            <option value="">Terbaru</option>
            <option value="price-asc">Harga: termurah</option>
            <option value="price-desc">Harga: termahal</option>
            <option value="rating">Rating tertinggi</option>
          </select>
          {searchParams.category && (
            <input type="hidden" name="category" value={searchParams.category} />
          )}
          <button className="btn-primary">Cari</button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="card h-fit">
          <div className="mb-3 text-sm font-semibold text-white/80">Kategori</div>
          <div className="space-y-1">
            <Link
              href="/products"
              className={`block rounded-lg px-3 py-2 text-sm ${
                !searchParams.category
                  ? "bg-brand-500/20 text-white"
                  : "text-white/70 hover:bg-white/5"
              }`}
            >
              Semua
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  searchParams.category === c.slug
                    ? "bg-brand-500/20 text-white"
                    : "text-white/70 hover:bg-white/5"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </aside>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {products.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-white/60">
              Tidak ada produk yang cocok.
            </div>
          ) : (
            products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                stockAvailable={p.stockItems.length}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
