"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import { LayoutDashboard, Package, LogOut, Menu, X } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

interface Props {
  children: ReactNode;
}

const menuItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Data Barang",
    href: "/dashboard/data-barang",
    icon: Package,
  },
];

export default function DashboardShell({ children }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  const handleLogout = async () => {
    try {
      setLoadingLogout(true);
      await signOut(auth);
      router.push("/login");
    } catch (err) {
      console.error(err);
      alert("Gagal logout");
    } finally {
      setLoadingLogout(false);
      setMobileOpen(false);
    }
  };

  const renderMenu = () => (
    <nav className="space-y-2">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.title}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`group flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${
              isActive
                ? "border-pink-400/30 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 text-white"
                : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5"
            }`}
          >
            <Icon size={18} />
            {item.title}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e] text-white lg:flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-white/10 bg-[#0b0a1f] lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <h1 className="text-xl font-bold text-pink-400">NICHO VAPOR</h1>
          <p className="text-xs text-slate-400">Control system</p>
        </div>

        <div className="flex-1 px-4 py-6">{renderMenu()}</div>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="w-full rounded-xl bg-red-500/10 px-4 py-3 text-sm hover:bg-red-500/20"
          >
            {loadingLogout ? "Logout..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* CONTENT */}
      <div className="flex-1">
        {/* MOBILE BUTTON */}
        <div className="p-4 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-white/10 p-2"
          >
            <Menu />
          </button>
        </div>

        {/* PAGE CONTENT */}
        <main className="p-4 md:p-6">{children}</main>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />

          <div className="absolute left-0 top-0 h-full w-[260px] bg-[#0b0a1f] p-4">
            <div className="flex justify-between mb-4">
              <h1 className="text-lg text-pink-400 font-bold">NICHO VAPOR</h1>
              <button onClick={() => setMobileOpen(false)}>
                <X />
              </button>
            </div>

            {renderMenu()}

            <button
              onClick={handleLogout}
              className="mt-6 w-full rounded-xl bg-red-500/10 px-4 py-3 text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
