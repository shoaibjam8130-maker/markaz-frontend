import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function EditorsPick() {
  return (
    <section className="w-full bg-white py-4" aria-label="Editor's pick">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 px-6 py-10 sm:px-10">
          <Sparkles
            size={120}
            aria-hidden="true"
            className="absolute -right-4 -top-6 rotate-12 text-rose-200/70"
          />
          <div className="relative max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
              Editor&apos;s pick
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              The looks everyone is reaching for
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
              Curated favourites across fashion, beauty and home — refreshed weekly.
            </p>
            <Link
              href="/category"
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Browse all categories <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
