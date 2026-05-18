import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import ProductForm from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProduct({
  params
}: {
  params: { id: string };
}) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id: params.id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } })
  ]);
  if (!product) return notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Produk</h1>
        <p className="mt-1 text-white/60">{product.name}</p>
      </div>
      <ProductForm
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.image,
          rating: product.rating,
          featured: product.featured,
          active: product.active,
          categoryId: product.categoryId
        }}
      />
    </div>
  );
}
