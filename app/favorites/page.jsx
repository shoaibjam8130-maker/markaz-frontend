"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { productId, useFavorites, writeFavorites } from "@/lib/store";
import ProductCard from "@/components/ProductCard";

export default function FavoritesPage() {
  const { items: favorites, loaded } = useFavorites();

  const clearAll = () => {
    writeFavorites([]);
    toast.success("Favorites cleared");
  };

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            <Heart size={26} className="fill-rose-500 text-rose-500" aria-hidden="true" />
            My favorites
          </h1>
          <p className="mt-1 text-sm text-slate-500" aria-live="polite">
            {loaded
              ? favorites.length
                ? `${favorites.length} saved ${favorites.length === 1 ? "product" : "products"}`
                : "Products you save with the heart icon will appear here."
              : "Loading your favorites…"}
          </p>
        </div>
        {favorites.length > 1 ? (
          <button
            type="button"
            onClick={clearAll}
            className="flex min-h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Trash2 size={15} aria-hidden="true" /> Clear all
          </button>
        ) : null}
      </div>

      {loaded && favorites.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Heart size={40} className="mx-auto text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No favorites yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Tap the heart on any product to save it here for later.
          </p>
          <Link href="/shop/search" className="btn-primary mt-5">
            Discover products
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {favorites.map((product) => (
            <li key={productId(product)}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
