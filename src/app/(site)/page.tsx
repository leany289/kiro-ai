import Link from "next/link";
import { prisma } from "@/lib/db";
import ProductCard from "@/components/site/ProductCard";
import {
  ShieldCheck,
  Zap,
  Headphones,
  CreditCard,
  Star,
  ArrowRight,
  Sparkles
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    where: { active: true, featured: true },
    include: {
      category: true,
      stockItems: { where: { used: false }, select: { id: true } }
    },
    take: 8,
    orderBy: { createdAt: "desc" }
  });

  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" }
  });

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="absolute inset-0 bg-grid-pattern bg-[size:48px_48px] opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 sm:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="badge mb-6">
              <Sparkles className="h-3.5 w-3.5 text-brand-300" />
              Trusted by 12.000+ pengguna
            </span>
            <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
              Apps Premium Original,{" "}
              <span className="text-gradient">Harga Terjangkau</span>
            </h1>
            <p className="mt-6 text-lg text-white/70">
              Netflix, Spotify, ChatGPT, Adobe, dan ratusan aplikasi premium
              lainnya. Bayar pakai QRIS, terima produk otomatis dalam hitungan
              detik.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/products" className="btn-primary">
                Mulai Belanja <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/catalog" className="btn-ghost">
                Jelajahi Katalog
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-white/60">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                4.9/5 dari 3.200 review
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Garansi 100% original
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-400" />
                Auto-delivery instan
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { i: Zap, t: "Auto Delivery", d: "Produk dikirim otomatis setelah pembayaran QRIS terdeteksi." },
            { i: CreditCard, t: "QRIS All Bank", d: "Bayar pakai semua e-wallet & m-banking dengan QRIS." },
            { i: ShieldCheck, t: "100% Original", d: "Lisensi resmi, garansi penuh selama masa aktif." },
            { i: Headphones, t: "Support 24/7", d: "Tim support siap membantu kapan saja via WhatsApp." }
          ].map(({ i: Icon, t, d }) => (
            <div key={t} className="card">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-purple-500">
                <Icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-4 font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-white/60">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Kategori Populer</h2>
            <p className="mt-1 text-sm text-white/60">
              Temukan aplikasi sesuai kebutuhanmu
            </p>
          </div>
          <Link href="/catalog" className="text-sm text-brand-300 hover:text-brand-200">
            Lihat semua →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center transition hover:border-brand-400/50 hover:bg-white/[0.06]"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-purple-500/20 text-2xl">
                ✨
              </div>
              <div className="mt-3 text-sm font-semibold">{c.name}</div>
              <div className="text-xs text-white/50">
                {c._count.products} produk
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Produk Unggulan</h2>
            <p className="mt-1 text-sm text-white/60">
              Pilihan terbaik dengan harga spesial
            </p>
          </div>
          <Link href="/products" className="text-sm text-brand-300 hover:text-brand-200">
            Semua produk →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              product={{ ...p, rating: p.rating }}
              stockAvailable={p.stockItems.length}
            />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-brand-600/30 via-purple-600/20 to-pink-500/20 p-10 text-center">
          <div className="absolute inset-0 bg-grid-pattern bg-[size:32px_32px] opacity-30" />
          <div className="relative">
            <h3 className="text-2xl font-bold sm:text-3xl">
              Siap upgrade ke premium?
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-white/70">
              Ratusan aplikasi original menunggu. Mulai dari 25 ribuan, kirim
              instan setelah QRIS dibayar.
            </p>
            <Link href="/products" className="btn-primary mt-6">
              Pilih Produk Sekarang <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
