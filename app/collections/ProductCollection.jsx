"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { fetchAllProducts } from "@/lib/api";
import { categoryName, groupName, productId } from "@/lib/store";
import ProductCard, { ProductCardSkeleton } from "@/components/ProductCard";

const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

function matches(product, collectionName, filterBy) {
  const target = normalize(collectionName);
  if (!target) return true;
  if (filterBy === "category") return normalize(categoryName(product)) === target;
  const group = normalize(groupName(product));
  // Support the old "Trading Unstitched" group spelling.
  return (
    group === target ||
    (target === "trendingunstitchedsuits" && group === "tradingunstitched")
  );
}

/**
 * One product rail. All rails share the cached fetchAllProducts()
 * request, guests can load public products without a token, empty
 * rails can hide themselves on the home page, and retry refetches
 * instead of reloading the whole page.
 */
export default function ProductCollection({
  groupName: group,
  categoryName: category,
  title,
  filterBy = "group",
  hideWhenEmpty = false,
  layout = "rail",
}) {
  const collectionName = group || category || title;
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const railRef = useRef(null);

  const load = useCallback(
    (force = false) => {
      fetchAllProducts({ force }).then(
        (all) => {
          setProducts(all.filter((product) => matches(product, collectionName, filterBy)));
          setStatus("ready");
        },
        (err) => {
          setError(err?.message || "Unable to load products.");
          setStatus("error");
        }
      );
    },
    [collectionName, filterBy]
  );

  useEffect(() => {
    load();
  }, [load]);

  if (hideWhenEmpty && status === "ready" && products.length === 0) return null;
  if (hideWhenEmpty && status === "error") return null;

  const seeAllHref =
    filterBy === "category"
      ? `/shop/search?q=${encodeURIComponent(collectionName)}`
      : `/${encodeURIComponent(normalize(collectionName))}`;
  const scroll = (direction) =>
    railRef.current?.scrollBy({ left: direction * 320, behavior: "smooth" });

  return (
    <section className="w-full bg-white py-8" aria-label={title}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
          {layout === "rail" ? (
            <Link
              href={seeAllHref}
              className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
            >
              See all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {status === "loading" ? (
          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
            role="status"
            aria-label={`Loading ${title}`}
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : status === "error" ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center" role="alert">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => {
                setStatus("loading");
                setError("");
                load(true);
              }}
              className="btn-primary mt-4"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <PackageSearch size={36} className="mx-auto text-slate-400" aria-hidden="true" />
            <p className="mt-3 font-semibold text-slate-800">No products here yet</p>
            <p className="mt-1 text-sm text-slate-500">
              New items are added regularly — browse everything in the meantime.
            </p>
            <Link href="/shop/search" className="btn-primary mt-5">
              Browse all products
            </Link>
          </div>
        ) : layout === "grid" ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {products.map((product) => (
              <li key={productId(product)}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative">
            <div
              ref={railRef}
              className="flex snap-x gap-3 overflow-x-auto scroll-smooth pb-2 scrollbar-hide sm:gap-4"
            >
              {products.map((product) => (
                <div
                  key={productId(product)}
                  className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[19%]"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label={`Scroll ${title} backwards`}
              className="absolute -left-2 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white shadow-md transition hover:bg-slate-50 md:flex"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label={`Scroll ${title} forwards`}
              className="absolute -right-2 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white shadow-md transition hover:bg-slate-50 md:flex"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
