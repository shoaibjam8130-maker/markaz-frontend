"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  Banknote,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RotateCcw,
  Search,
  ShoppingCart,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { clearAuthSession } from "@/lib/api";
import { useAccountSummary } from "@/lib/store";

const trustItems = [
  { icon: Truck, label: "Pakistan-wide delivery" },
  { icon: Banknote, label: "Cash on delivery" },
  { icon: RotateCcw, label: "7-day returns" },
  { icon: BadgeCheck, label: "Verified sellers" },
];

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "";
  const router = useRouter();
  const account = useAccountSummary();
  const counts = account;
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const onSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/shop/search?q=${encodeURIComponent(term)}` : "/shop/search");
  };

  const onLogout = () => {
    clearAuthSession();
    router.push("/");
    router.refresh();
  };

  const linkClass = (href) =>
    `flex min-h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-white ${
      pathname === href ? "bg-white/15 text-white" : "text-emerald-50"
    }`;

  const searchForm = (id) => (
    <form onSubmit={onSearch} role="search" className="flex w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products, categories and more"
        className="min-w-0 flex-1 rounded-l-full border-0 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
      />
      <button
        type="submit"
        aria-label="Search"
        className="flex items-center gap-1.5 rounded-r-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        <Search size={16} aria-hidden="true" />
        <span className="hidden sm:inline">Search</span>
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-50 shadow-sm">
      <div className="bg-slate-900 text-white">
        <ul className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 gap-y-1 overflow-x-auto px-4 py-1.5 text-xs scrollbar-hide sm:justify-between">
          {trustItems.map(({ icon: Icon, label }) => (
            <li key={label} className="flex shrink-0 items-center gap-1.5">
              <Icon size={14} className="text-emerald-400" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <nav aria-label="Main" className="bg-emerald-700">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="shrink-0 text-2xl font-extrabold tracking-tight text-white"
            aria-label="Markaz home"
          >
            Markaz<span className="text-emerald-300">.</span>
          </Link>

          <div className="mx-2 hidden min-w-0 flex-1 md:block">{searchForm("site-search")}</div>

          <div className="ml-auto flex items-center gap-1">
            {account.isAdmin ? (
              <Link
                href={pathname.startsWith("/AdminDashboard") ? "/" : "/AdminDashboard"}
                className={`${linkClass("/AdminDashboard")} hidden lg:flex`}
              >
                <LayoutDashboard size={18} aria-hidden="true" />
                {pathname.startsWith("/AdminDashboard") ? "Website" : "Dashboard"}
              </Link>
            ) : null}

            {account.loggedIn ? (
              <button
                type="button"
                onClick={onLogout}
                className="hidden min-h-10 items-center gap-1.5 rounded-full bg-red-700 px-3 text-sm font-semibold text-white transition hover:bg-red-800 sm:flex"
              >
                <LogOut size={18} aria-hidden="true" />
                Logout
              </button>
            ) : (
              <Link href="/auth/login" className={`${linkClass("/auth/login")} hidden sm:flex`}>
                <UserRound size={18} aria-hidden="true" />
                Login
              </Link>
            )}

            <Link href="/Inquiry" className={`${linkClass("/Inquiry")} hidden lg:flex`}>
              <Package size={18} aria-hidden="true" />
              Orders
            </Link>

            <Link
              href="/favorites"
              className={linkClass("/favorites")}
              aria-label={`Favorites, ${counts.favorites} saved`}
            >
              <span className="relative">
                <Heart size={20} aria-hidden="true" />
                <Badge count={counts.favorites} />
              </span>
              <span className="hidden sm:inline">Wishlist</span>
            </Link>

            <Link
              href="/shop/cart"
              className={linkClass("/shop/cart")}
              aria-label={`Cart, ${counts.cart} items`}
            >
              <span className="relative">
                <ShoppingCart size={20} aria-hidden="true" />
                <Badge count={counts.cart} />
              </span>
              <span className="hidden sm:inline">Cart</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="px-4 pb-3 md:hidden">{searchForm("site-search-mobile")}</div>

        {menuOpen ? (
          <div className="border-t border-white/15 px-4 pb-4 pt-2 md:hidden" onClick={() => setMenuOpen(false)}>
            <ul className="grid gap-1 text-white">
              <li>
                <Link href="/shop/search" className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-white/10">
                  <Search size={18} aria-hidden="true" /> Browse all products
                </Link>
              </li>
              <li>
                <Link href="/shop/orders" className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-white/10">
                  <Package size={18} aria-hidden="true" /> My orders
                </Link>
              </li>
              {account.isAdmin ? (
                <li>
                  <Link href="/AdminDashboard" className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-white/10">
                    <LayoutDashboard size={18} aria-hidden="true" /> Admin dashboard
                  </Link>
                </li>
              ) : null}
              <li>
                {account.loggedIn ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-11 w-full items-center gap-2 rounded-lg bg-red-700 px-3 text-left font-semibold text-white hover:bg-red-800"
                  >
                    <LogOut size={18} aria-hidden="true" /> Logout
                  </button>
                ) : (
                  <Link href="/auth/login" className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-white/10">
                    <UserRound size={18} aria-hidden="true" /> Login
                  </Link>
                )}
              </li>
            </ul>
          </div>
        ) : null}
      </nav>
    </header>
  );
}
