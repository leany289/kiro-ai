import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  LogOut,
  Sparkles,
  Tag
} from "lucide-react";
import LogoutBtn from "./LogoutBtn";

export const dynamic = "force-dynamic";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produk", icon: Package },
  { href: "/admin/categories", label: "Kategori", icon: Tag },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/orders", label: "Pesanan", icon: ShoppingBag }
];

export default function AdminPanelLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#05060f]">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-white/5 bg-[#070819] p-4 md:flex">
          <Link href="/admin" className="mb-8 flex items-center gap-2 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-500">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Premium Store</div>
              <div className="text-xs text-white/40">Admin</div>
            </div>
          </Link>
          <nav className="flex-1 space-y-1">
            {items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                <it.icon className="h-4 w-4" />
                {it.label}
              </Link>
            ))}
          </nav>
          <LogoutBtn />
          <Link
            href="/"
            className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-white/40 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 rotate-180" /> Kembali ke toko
          </Link>
        </aside>
        <main className="flex-1 p-6 sm:p-10">{children}</main>
      </div>
    </div>
  );
}
