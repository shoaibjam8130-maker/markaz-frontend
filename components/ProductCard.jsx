"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ImageOff, ShoppingCart, Star } from "lucide-react";
import toast from "react-hot-toast";
import { resolveAssetUrl } from "@/lib/api";
import {
  addToCart,
  categoryName,
  formatPKR,
  productId,
  productImageValue,
  productRating,
  productTitle,
  toggleFavorite,
  useFavorites,
} from "@/lib/store";

/** Shared product card used by collections, search and favorites. */
export default function ProductCard({ product, showAddToCart = true }) {
  const id = productId(product);
  const title = productTitle(product);
  const image = resolveAssetUrl(productImageValue(product));
  const rating = productRating(product);
  const category = categoryName(product);
  const { items: favorites } = useFavorites();
  const favorite = favorites.some((item) => item._id === id);

  if (!id) return null;

  const onToggleFavorite = () => {
    const saved = toggleFavorite(product);
    toast.success(saved ? "Saved to favorites" : "Removed from favorites");
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/shop/product/${encodeURIComponent(id)}`}
        className="relative block aspect-[4/3] overflow-hidden bg-slate-100"
        aria-label={title}
      >
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
            <ImageOff size={28} aria-hidden="true" />
            <span className="text-xs">No image</span>
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={onToggleFavorite}
        aria-pressed={favorite}
        aria-label={favorite ? `Remove ${title} from favorites` : `Save ${title} to favorites`}
        className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow transition hover:scale-105"
      >
        <Heart
          size={18}
          className={favorite ? "fill-rose-500 text-rose-500" : "text-slate-600"}
          aria-hidden="true"
        />
      </button>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {category ? (
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
            {category}
          </p>
        ) : null}
        <Link
          href={`/shop/product/${encodeURIComponent(id)}`}
          className="mt-1 line-clamp-2 min-h-10 text-sm font-medium leading-5 text-slate-800 hover:text-emerald-700"
        >
          {title}
        </Link>
        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          <Star
            size={14}
            aria-hidden="true"
            className={rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
          />
          <span>{rating ? rating.toFixed(1) : "New"}</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <p className="text-base font-bold text-slate-900">
            {formatPKR(product.price)}
          </p>
          {showAddToCart ? (
            <button
              type="button"
              onClick={() => {
                addToCart(product);
                toast.success("Added to cart");
              }}
              aria-label={`Add ${title} to cart`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white transition hover:bg-emerald-700"
            >
              <ShoppingCart size={17} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-hidden="true">
      <div className="skeleton aspect-[4/3]" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-5 w-1/2 rounded" />
      </div>
    </div>
  );
}
