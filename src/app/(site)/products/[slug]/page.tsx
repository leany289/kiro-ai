import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatIDR } from "@/lib/utils";
import { Star, ShieldCheck, Zap, Package } from "lucide-react";
import BuyForm from "./BuyForm";

export const dynamic = "force-dynamic";

export default async function ProductDetail({
  params
}: {
  params: { slug: string };
}) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      category: true,
      stockItems: { where: { used: false }, select: { id: true } }
    }
  });
  if (!product || !product.active) return notFound();

  const stock = product.stockItems.length;
  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="badge">{product.category.name}</span>
            {discount > 0 && (
              <span className="rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-2.5 py-0.5 text-xs font-bold">
                Hemat {discount}%
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{product.name}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1 text-amber-300">
              <Star className="h-4 w-4 fill-amber-300" /> {product.rating.toFixed(1)}
            </div>
            <div className="text-white/50">|</div>
            <div className="flex items-center gap-1 text-white/70">
              <Package className="h-4 w-4" />
              Stok: {stock > 0 ? `${stock} tersedia` : "Habis"}
            </div>
          </div>

          <div className="mt-6">
            {product.originalPrice && (
              <div className="text-sm text-white/40 line-through">
                {formatIDR(product.originalPrice)}
              </div>
            )}
            <div className="text-4xl font-bold text-gradient">
              {formatIDR(product.price)}
            </div>
          </div>

          <p className="mt-6 leading-relaxed text-white/70">
            {product.description}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div className="text-sm">
                <div className="font-semibold">Garansi Original</div>
                <div className="text-white/50">Lisensi resmi</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <Zap className="h-5 w-5 text-yellow-400" />
              <div className="text-sm">
                <div className="font-semibold">Pengiriman Instan</div>
                <div className="text-white/50">Auto-deliver</div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <BuyForm
              productId={product.id}
              productName={product.name}
              price={product.price}
              outOfStock={stock === 0}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
