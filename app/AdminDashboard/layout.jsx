"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Store,
  Tags,
  Users,
  X,
} from "lucide-react";
import { clearAuthSession } from "@/lib/api";

const menuItems = [
  { name: "Dashboard", path: "/AdminDashboard", icon: LayoutDashboard },
  { name: "Users", path: "/AdminDashboard/Users", icon: Users },
  { name: "Products", path: "/AdminDashboard/Product", icon: Package },
  { name: "Categories", path: "/AdminDashboard/Category", icon: Tags },
  { name: "Groups", path: "/AdminDashboard/Group", icon: Layers },
  { name: "Orders", path: "/AdminDashboard/Orders", icon: ClipboardList },
];

export default function AdminDashboardLayout({ children }) {
  const pathname = usePathname() || "";
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) =>
    pathname === path ||
    (path !== "/AdminDashboard" && pathname.startsWith(`${path}/`));

  const logout = () => {
    clearAuthSession();
    router.push("/auth/login");
    router.refresh();
  };

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1">
      {menuItems.map(({ name, path, icon: Icon }) => (
        <Link
          key={path}
          href={path}
          onClick={() => setMenuOpen(false)}
          aria-current={isActive(path) ? "page" : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition ${
            isActive(path)
              ? "bg-white text-emerald-800 shadow-sm"
              : "text-emerald-50 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Icon size={19} aria-hidden="true" />
          {name}
        </Link>
      ))}
      <Link
        href="/"
        className="mt-4 flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-emerald-50 transition hover:bg-white/10 hover:text-white"
      >
        <Store size={19} aria-hidden="true" />
        View website
      </Link>
      <button
        type="button"
        onClick={logout}
        className="mt-auto flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-left text-sm font-medium text-emerald-50 transition hover:bg-red-500/90 hover:text-white"
      >
        <LogOut size={19} aria-hidden="true" />
        Logout
      </button>
    </nav>
  );

  return (
    <div className="admin-shell min-h-screen bg-slate-50 lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-[104px] hidden h-[calc(100vh-104px)] flex-col bg-emerald-800 p-4 lg:flex">
        <p className="px-3 pb-4 text-xs font-bold uppercase tracking-widest text-emerald-200">
          Markaz admin
        </p>
        {nav}
      </aside>

      <div className="min-w-0">
        {/* Mobile admin bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 lg:hidden">
          <span className="text-sm font-bold text-slate-900">Markaz admin</span>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          >
            {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
        {menuOpen ? (
          <div className="bg-emerald-800 p-4 lg:hidden">{nav}</div>
        ) : null}

        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
