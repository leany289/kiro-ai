import Link from "next/link";
import { formatIDR } from "@/lib/utils";
import { Star } from "lucide-react";

type Props = {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    originalPrice?: number | null;
    image: string;
    rating: number;
    category: { name: string };
    _count?: { stockItems: number };
  };
  stockAvailable?: number;
};

export default function ProductCard({ product, stockAvailable }: Props) {
  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;
  const stock = stockAvailable ?? product._count?.stockItems ?? 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition hover:border-brand-400/40 hover:bg-white/[0.05]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-brand-900/30 to-purple-900/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-2.5 py-1 text-xs font-bold text-white shadow">
            -{discount}%
          </span>
        )}
        <span className="absolute right-3 top-3 badge bg-black/40">
          {product.category.name}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold text-white">{product.name}</h3>
        <div className="mt-1 flex items-center gap-1 text-xs text-amber-300">
          <Star className="h-3.5 w-3.5 fill-amber-300" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="ml-2 text-white/40">
            Stok: {stock > 0 ? stock : "Habis"}
          </span>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            {product.originalPrice && (
              <div className="text-xs text-white/40 line-through">
                {formatIDR(product.originalPrice)}
              </div>
            )}
            <div className="text-lg font-bold text-gradient">
              {formatIDR(product.price)}
            </div>
          </div>
          <span className="text-xs font-semibold text-brand-300 group-hover:text-brand-200">
            Beli sekarang →
          </span>
        </div>
      </div>
    </Link>
  );
}
