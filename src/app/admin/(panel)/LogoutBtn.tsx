"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LogoutBtn() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }
  return (
    <button
      onClick={logout}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 transition hover:bg-rose-500/10 hover:text-rose-300"
    >
      <LogOut className="h-4 w-4" />
      Keluar
    </button>
  );
}
