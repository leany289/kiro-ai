import { prisma } from "@/lib/db";
import InventoryClient from "./InventoryClient";

export const dynamic = "force-dynamic";

export default async function InventoryPage({
  searchParams
}: {
  searchParams: { product?: string };
}) {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          stockItems: { where: { used: false } }
        }
      }
    }
  });
  const selectedId = searchParams.product || products[0]?.id || "";
  const stocks = selectedId
    ? await prisma.stockItem.findMany({
        where: { productId: selectedId },
        orderBy: [{ used: "asc" }, { createdAt: "desc" }],
        take: 200
      })
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inventory</h1>
        <p className="mt-1 text-white/60">
          Kelola stok lisensi/akun yang akan dikirim otomatis ke pembeli.
        </p>
      </div>
      <InventoryClient
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          available: p._count.stockItems
        }))}
        selectedId={selectedId}
        stocks={stocks.map((s) => ({
          id: s.id,
          content: s.content,
          used: s.used,
          orderId: s.orderId,
          createdAt: s.createdAt.toISOString()
        }))}
      />
    </div>
  );
}
