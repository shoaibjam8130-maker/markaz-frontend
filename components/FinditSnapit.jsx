import Link from "next/link";
import { Camera, Search } from "lucide-react";

/**
 * Honest version of the old banner: there is no image-search backend,
 * so this invites a normal catalogue search instead of promising AI
 * visual search and linking to a page that ignored the parameter.
 */
export default function FinditSnapit() {
  return (
    <section className="w-full py-4" aria-label="Search the catalogue">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/shop/search"
          className="group flex items-center gap-4 rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950 to-emerald-800 px-6 py-6 text-white shadow-sm transition hover:shadow-md sm:px-10"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <Camera size={24} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-bold">Looking for something specific?</span>
            <span className="block text-sm text-emerald-100/80">
              Search the full Markaz catalogue by name, category or keyword.
            </span>
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-emerald-900 transition group-hover:bg-emerald-50">
            <Search size={15} aria-hidden="true" /> Search
          </span>
        </Link>
      </div>
    </section>
  );
}
