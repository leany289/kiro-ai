import { prisma } from "@/lib/db";
import CategoriesClient from "./CategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" }
  });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Kategori</h1>
        <p className="mt-1 text-white/60">Kelompokkan produk Anda</p>
      </div>
      <CategoriesClient
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          productCount: c._count.products
        }))}
      />
    </div>
  );
}
