import Link from "next/link";
import {
  BadgeCheck,
  Banknote,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Truck,
} from "lucide-react";

const categoryHref = (name) => `/shop/home-page/${encodeURIComponent(name)}`;

const columns = [
  {
    title: "Shop",
    links: [
      ["All products", "/shop/search"],
      ["Cosmetics", categoryHref("Cosmetics")],
      ["Women's Unstitched", categoryHref("Women's Unstitched")],
      ["Men's Stitched", categoryHref("Men's Stitched")],
      ["Kids Clothing", categoryHref("Kids Clothing")],
      ["Home Essentials", categoryHref("Home Essentials")],
      ["Electronics", categoryHref("Electronics")],
      ["Perfumes", categoryHref("Perfumes")],
    ],
  },
  {
    title: "My account",
    links: [
      ["Login", "/auth/login"],
      ["Create account", "/auth/signup"],
      ["Reset password", "/auth/resetPassword"],
      ["My favorites", "/favorites"],
      ["Shopping cart", "/shop/cart"],
      ["My orders", "/shop/orders"],
    ],
  },
  {
    title: "Customer care",
    links: [
      ["Order inquiry", "/Inquiry"],
      ["Checkout", "/shop/checkout"],
      ["Browse categories", "/category"],
      ["Search products", "/shop/search"],
    ],
  },
];

const trust = [
  { icon: Banknote, title: "Cash on delivery", text: "Pay when your order arrives" },
  { icon: Truck, title: "Pakistan-wide shipping", text: "Delivery in 3–5 business days" },
  { icon: RotateCcw, title: "7-day returns", text: "Easy returns on every order" },
  { icon: BadgeCheck, title: "Verified sellers", text: "Trusted Pakistani sellers" },
];

export default function Footer() {
  return (
    <footer className="mt-0 border-t border-slate-200 bg-white">
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {trust.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{title}</span>
                <span className="block text-xs text-slate-500">{text}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-slate-900">
            Markaz<span className="text-emerald-600">.</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">
            Pakistan&apos;s online marketplace — fashion, beauty, home, kids and
            electronics from trusted local sellers, with cash on delivery
            nationwide.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
            <li>
              <a href="mailto:hello@markaz.app" className="flex items-center gap-2 hover:text-emerald-700">
                <Mail size={16} aria-hidden="true" /> hello@markaz.app
              </a>
            </li>
            <li>
              <a href="tel:+923022222277" className="flex items-center gap-2 hover:text-emerald-700">
                <Phone size={16} aria-hidden="true" /> +92 302 2222277
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              Street No. 34, Sector G-9/1, Islamabad, Pakistan
            </li>
          </ul>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h3 className="text-sm font-bold text-slate-900">{column.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {column.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-slate-500 transition hover:text-emerald-700">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </section>

      <section className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} Markaz. All rights reserved.</span>
          <span className="font-medium text-slate-600">Made for Pakistan</span>
          <span className="ml-auto flex gap-5">
            <Link href="/Inquiry" className="hover:text-emerald-700">Help</Link>
            <Link href="/favorites" className="hover:text-emerald-700">Favorites</Link>
            <Link href="/shop/orders" className="hover:text-emerald-700">Orders</Link>
          </span>
        </div>
      </section>
    </footer>
  );
}
