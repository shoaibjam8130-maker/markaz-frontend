import Link from "next/link";
import { ArrowRight, Globe2 } from "lucide-react";

export default function ShopfromChina() {
  return (
    <section className="w-full bg-white py-8" aria-label="Shop from China">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-50 to-amber-100 px-6 py-10 sm:px-10">
          <Globe2
            size={150}
            aria-hidden="true"
            className="absolute -right-6 -top-8 text-orange-200/80"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                Shop from China
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Millions of products, direct from China
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                Buy just one item with door-to-door delivery across Pakistan.
              </p>
            </div>
            <Link
              href="https://www.markaz.app/china"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-orange-600 px-5 text-sm font-bold text-white transition hover:bg-orange-700"
            >
              Open Markaz China <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
