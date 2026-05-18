import Link from "next/link";
import { Sparkles, ShoppingBag } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#05060f]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 shadow-lg shadow-brand-500/30">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Premium<span className="text-gradient">Store</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-white/70 md:flex">
          <Link href="/" className="hover:text-white">
            Beranda
          </Link>
          <Link href="/catalog" className="hover:text-white">
            Katalog
          </Link>
          <Link href="/products" className="hover:text-white">
            Semua Produk
          </Link>
          <Link href="/order/track" className="hover:text-white">
            Cek Pesanan
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/products" className="btn-ghost hidden sm:inline-flex">
            <ShoppingBag className="h-4 w-4" />
            Belanja
          </Link>
          <Link href="/admin/login" className="btn-primary">
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
