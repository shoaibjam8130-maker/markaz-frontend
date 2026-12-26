"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PackageSearch, Search } from "lucide-react";
import { fetchAllProducts } from "@/lib/api";
import { categoryName, groupName, productId, productTitle } from "@/lib/store";
import ProductCard, { ProductCardSkeleton } from "@/components/ProductCard";

const SORTS = [
  { value: "relevance", label: "Most relevant" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title", label: "Name: A to Z" },
];

export default function SearchClient() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [sort, setSort] = useState("relevance");

  const load = useCallback((force = false) => {
    fetchAllProducts({ force }).then(
      (all) => {
        setProducts(all);
        setStatus("ready");
      },
      (err) => {
        setError(err?.message || "Unable to load products.");
        setStatus("error");
      }
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = terms.length
      ? products.filter((product) => {
          const haystack =
            `${productTitle(product)} ${categoryName(product)} ${groupName(product)} ${product.description || ""}`.toLowerCase();
          return terms.every((term) => haystack.includes(term));
        })
      : [...products];
    if (sort === "price-asc") filtered.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") filtered.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "title") {
      filtered.sort((a, b) => productTitle(a).localeCompare(productTitle(b)));
    }
    return filtered;
  }, [products, query, sort]);

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            <Search size={26} className="text-emerald-600" aria-hidden="true" />
            {query ? `Results for “${query}”` : "All products"}
          </h1>
          <p className="mt-1 text-sm text-slate-500" aria-live="polite">
            {status === "ready"
              ? `${results.length} ${results.length === 1 ? "product" : "products"} found`
              : "Searching the Markaz catalogue…"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="search-sort" className="text-sm font-medium text-slate-600">
            Sort
          </label>
          <select
            id="search-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="input w-auto py-2"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {status === "loading" ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" role="status" aria-label="Loading products">
          {Array.from({ length: 10 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : status === "error" ? (
        <div className="mt-8 rounded-2xl border border-red-100 bg-red-50 p-8 text-center" role="alert">
          <p className="font-semibold text-red-700">We could not load products</p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setError("");
              load(true);
            }}
            className="btn-primary mt-5"
          >
            Try again
          </button>
        </div>
      ) : results.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <PackageSearch size={40} className="mx-auto text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            {query ? `Nothing matched “${query}”` : "No products available yet"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Try a shorter keyword, check the spelling, or browse a category instead.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/shop/search" className="btn-primary">View all products</Link>
            <Link href="/category" className="btn-secondary">Browse categories</Link>
          </div>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {results.map((product) => (
            <li key={productId(product)}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
