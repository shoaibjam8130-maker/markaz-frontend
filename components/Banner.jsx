import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Globe2,
  MapPin,
  RotateCcw,
  Truck,
} from "lucide-react";

const valueProps = [
  { icon: Banknote, label: "Cash on delivery" },
  { icon: Truck, label: "Pakistan-wide delivery" },
  { icon: RotateCcw, label: "7-day returns" },
  { icon: BadgeCheck, label: "Verified sellers" },
];

/**
 * CSS/icon hero — the previous version pointed at /banners/*.jpg files
 * that do not exist in public/, so every banner was a broken image.
 */
export default function Banner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8" aria-label="Welcome to Markaz">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 px-6 py-10 text-white sm:px-10 sm:py-14 lg:col-span-2">
          <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div aria-hidden="true" className="absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-emerald-400/20" />
          <div className="relative max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
              Pakistan&apos;s online marketplace
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Everything you love, delivered to your door
            </h1>
            <p className="mt-3 text-sm leading-6 text-emerald-50 sm:text-base">
              Fashion, beauty, home essentials and more from trusted Pakistani
              sellers — at prices in PKR, with cash on delivery.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/shop/search"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
              >
                Shop now <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="/category"
                className="inline-flex min-h-11 items-center rounded-full border border-white/50 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Browse categories
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-emerald-50">
              {valueProps.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Icon size={15} aria-hidden="true" /> {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Link
            href="/shop/search"
            className="group flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <MapPin size={24} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-medium text-slate-500">You&apos;re here</span>
              <span className="block font-bold text-slate-900 group-hover:text-emerald-700">
                Shop from Pakistan
              </span>
              <span className="block text-xs text-slate-500">Fast 3–5 day local delivery</span>
            </span>
          </Link>
          <a
            href="https://www.markaz.app/china"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-3xl border border-orange-100 bg-orange-50 p-5 shadow-sm transition hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-orange-600">
              <Globe2 size={24} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-medium text-orange-700">Cross-border</span>
              <span className="block font-bold text-slate-900 group-hover:text-orange-700">
                Shop from China
              </span>
              <span className="block text-xs text-slate-500">Millions of products, door to door</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
