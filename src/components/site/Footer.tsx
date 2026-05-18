import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 bg-[#05060f]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-500">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-base font-bold">
                Premium<span className="text-gradient">Store</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-white/60">
              Marketplace aplikasi premium original dengan harga termurah dan
              pengiriman instan.
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Produk</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/catalog" className="hover:text-white">Katalog</Link></li>
              <li><Link href="/products" className="hover:text-white">Semua Produk</Link></li>
              <li><Link href="/products?featured=1" className="hover:text-white">Featured</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Pesanan</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/order/track" className="hover:text-white">Cek Pesanan</Link></li>
              <li><Link href="/admin/login" className="hover:text-white">Admin</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Kontak</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li>Email: support@premiumstore.id</li>
              <li>WhatsApp: +62 812-0000-0000</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-white/40">
          (c) {new Date().getFullYear()} PremiumStore. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
