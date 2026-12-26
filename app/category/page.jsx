import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, categoryHref } from "@/components/ShopByCategory";

export const metadata = { title: "Categories" };

export default function CategoryPage() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Shop by category</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
        Browse every department on Markaz. Prices are in PKR with cash on
        delivery available across Pakistan.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map(({ name, icon: Icon, tint }) => (
          <li key={name}>
            <Link
              href={categoryHref(name)}
              className="group flex h-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tint}`}>
                <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-slate-900 group-hover:text-emerald-700">{name}</span>
                <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                  Shop now <ArrowRight size={13} aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
