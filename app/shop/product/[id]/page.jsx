"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Heart,
  ImageOff,
  Minus,
  Plus,
  RotateCcw,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";
import { fetchAllProducts, resolveAssetUrl } from "@/lib/api";
import {
  MAX_QUANTITY,
  addToCart,
  categoryName,
  formatPKR,
  groupName,
  productId,
  productImageValue,
  productRating,
  productTitle,
  toggleFavorite,
  useFavorites,
} from "@/lib/store";
import ProductCard from "@/components/ProductCard";

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { items: favorites } = useFavorites();
  const favorite = favorites.some((item) => item._id === String(id));
  const [added, setAdded] = useState(false);

  const load = useCallback(
    (force = false) => {
      if (!id) return;
      // GET /products/:id is not a backend route (single-product reads
      // are admin-only), so resolve from the public list — which is
      // cached and shared with the home/search pages.
      fetchAllProducts({ force }).then(
        (products) => {
        const found = products.find((item) => productId(item) === String(id));
        if (!found) {
          setStatus("not-found");
          return;
        }
        setProduct(found);
        const category = categoryName(found);
        const group = groupName(found);
        setRelated(
          products
            .filter(
              (item) =>
                productId(item) !== String(id) &&
                ((category && categoryName(item) === category) ||
                  (group && groupName(item) === group))
            )
            .slice(0, 5)
        );
          setStatus("ready");
        },
        (err) => {
          setError(err?.message || "Unable to load this product.");
          setStatus("error");
        }
      );
    },
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading") {
    return (
      <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8" role="status" aria-label="Loading product">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="skeleton aspect-[4/3] rounded-3xl" />
          <div className="space-y-4">
            <div className="skeleton h-4 w-32 rounded" />
            <div className="skeleton h-10 w-full rounded" />
            <div className="skeleton h-10 w-2/3 rounded" />
            <div className="skeleton h-8 w-40 rounded" />
            <div className="skeleton h-24 w-full rounded-2xl" />
            <div className="skeleton h-12 w-full rounded-xl" />
          </div>
        </div>
      </main>
    );
  }

  if (status !== "ready" || !product) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-12 text-center">
        <ImageOff size={44} className="text-slate-300" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          {status === "not-found" ? "Product not found" : "We could not load this product"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          {status === "not-found"
            ? "It may have been removed or the link is incorrect."
            : error}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {status === "error" ? (
            <button
              type="button"
              onClick={() => {
                setStatus("loading");
                setError("");
                load(true);
              }}
              className="btn-primary"
            >
              Try again
            </button>
          ) : null}
          <Link href="/shop/search" className="btn-secondary">
            Browse all products
          </Link>
        </div>
      </main>
    );
  }

  const title = productTitle(product);
  const image = resolveAssetUrl(productImageValue(product));
  const rating = productRating(product);
  const ratingCount =
    product.rating && typeof product.rating === "object"
      ? Number(product.rating.count) || 0
      : Number(product.ratingCount) || 0;
  const category = categoryName(product);

  const onAddToCart = () => {
    addToCart(product, quantity); // dispatches cartUpdated for the navbar badge
    setAdded(true);
    toast.success(`${quantity} × ${title} added to cart`);
    window.setTimeout(() => setAdded(false), 2500);
  };

  const onBuyNow = () => {
    addToCart(product, quantity);
    router.push("/shop/checkout");
  };

  const onToggleFavorite = () => {
    const saved = toggleFavorite(product);
    toast.success(saved ? "Saved to favorites" : "Removed from favorites");
  };

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="flex items-center gap-1 hover:text-emerald-700">
          <ArrowLeft size={15} aria-hidden="true" /> Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop/search" className="hover:text-emerald-700">Products</Link>
        {category ? (
          <>
            <span aria-hidden="true">/</span>
            <Link
              href={`/shop/home-page/${encodeURIComponent(category)}`}
              className="hover:text-emerald-700"
            >
              {category}
            </Link>
          </>
        ) : null}
      </nav>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {image ? (
            <Image
              src={image}
              alt={title}
              fill
              unoptimized
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
              <ImageOff size={40} aria-hidden="true" />
              <span className="text-sm">No image available</span>
            </span>
          )}
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={favorite}
            aria-label={favorite ? "Remove from favorites" : "Save to favorites"}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow transition hover:scale-105"
          >
            <Heart
              size={20}
              aria-hidden="true"
              className={favorite ? "fill-rose-500 text-rose-500" : "text-slate-600"}
            />
          </button>
        </div>

        <section aria-label="Product details">
          {category ? (
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{category}</p>
          ) : null}
          <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-800">
              <Star
                size={16}
                aria-hidden="true"
                className={rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
              />
              {rating ? rating.toFixed(1) : "New product"}
            </span>
            {ratingCount ? <span>({ratingCount} reviews)</span> : null}
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <BadgeCheck size={15} className="text-emerald-600" aria-hidden="true" />
              Verified seller
            </span>
          </div>

          <p className="mt-5 text-3xl font-extrabold text-slate-900">{formatPKR(product.price)}</p>
          <p className="mt-1 text-xs text-slate-500">
            Inclusive of taxes · Delivery {formatPKR(200)} at checkout
          </p>

          {product.description ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-slate-900">About this product</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                {product.description}
              </p>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div>
              <span id="quantity-label" className="mb-1.5 block text-sm font-medium text-slate-700">
                Quantity
              </span>
              <div className="flex items-center rounded-full border border-slate-300 bg-white" role="group" aria-labelledby="quantity-label">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-l-full hover:bg-slate-50 disabled:opacity-40"
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <span className="min-w-10 text-center font-bold" aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(MAX_QUANTITY, value + 1))}
                  disabled={quantity >= MAX_QUANTITY}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-r-full hover:bg-slate-50 disabled:opacity-40"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="pt-6 text-sm text-slate-500">
              Total{" "}
              <span className="font-bold text-slate-900">
                {formatPKR(Number(product.price || 0) * quantity)}
              </span>
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={onAddToCart} className="btn-secondary w-full">
              {added ? (
                <>
                  <CheckCircle2 size={18} className="text-emerald-600" aria-hidden="true" /> Added
                </>
              ) : (
                <>
                  <ShoppingCart size={18} aria-hidden="true" /> Add to cart
                </>
              )}
            </button>
            <button type="button" onClick={onBuyNow} className="btn-primary w-full">
              <Zap size={18} aria-hidden="true" /> Buy now
            </button>
          </div>
          {added ? (
            <p aria-live="polite" className="mt-3 text-sm text-emerald-700">
              In your cart.{" "}
              <Link href="/shop/cart" className="font-semibold underline">
                View cart
              </Link>
            </p>
          ) : null}

          <ul className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Banknote size={18} className="shrink-0 text-emerald-600" aria-hidden="true" />
              Cash on delivery
            </li>
            <li className="flex items-center gap-2">
              <Truck size={18} className="shrink-0 text-emerald-600" aria-hidden="true" />
              3–5 day delivery
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw size={18} className="shrink-0 text-emerald-600" aria-hidden="true" />
              7-day returns
            </li>
          </ul>
        </section>
      </div>

      {related.length ? (
        <section className="mt-14" aria-label="Related products">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            You may also like
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {related.map((item) => (
              <li key={productId(item)}>
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
