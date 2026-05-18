import { prisma } from "@/lib/db";
import ProductForm from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tambah Produk</h1>
        <p className="mt-1 text-white/60">Buat produk baru untuk dijual.</p>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
