"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  ImageOff,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import { resolveAssetUrl } from "@/lib/api";
import { MAX_QUANTITY, formatPKR, readCart, useCart, writeCart } from "@/lib/store";

export default function CartPage() {
  const { items: cart, loaded } = useCart();

  useEffect(() => {
    // Persist the normalised cart (invalid ids/prices dropped,
    // duplicates merged, quantities clamped) back to storage.
    writeCart(readCart());
  }, []);

  const update = (items) => writeCart(items);
  const setQuantity = (id, quantity) =>
    update(
      cart.map((item) =>
        item._id === id
          ? { ...item, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) }
          : item
      )
    );
  const remove = (id) => update(cart.filter((item) => item._id !== id));

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!loaded) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-10" role="status" aria-label="Loading cart">
        <div className="skeleton h-9 w-56 rounded-lg" />
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="skeleton h-64 rounded-3xl lg:col-span-2" />
          <div className="skeleton h-64 rounded-3xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        <ShoppingCart size={28} className="text-emerald-600" aria-hidden="true" />
        Shopping cart
      </h1>
      <p className="mt-1 text-sm text-slate-500" aria-live="polite">
        {totalItems ? `${totalItems} ${totalItems === 1 ? "item" : "items"} in your cart` : "Your cart is empty"}
      </p>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <ShoppingCart size={44} className="mx-auto text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Nothing here yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Browse the catalogue and add something you like — cash on delivery is available.
          </p>
          <Link href="/shop/search" className="btn-primary mt-5">
            <ArrowLeft size={16} aria-hidden="true" /> Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
          <section className="space-y-4 lg:col-span-2" aria-label="Cart items">
            {cart.map((item) => {
              const image = resolveAssetUrl(item.image);
              return (
                <article
                  key={item._id}
                  className="flex gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <Link
                    href={`/shop/product/${encodeURIComponent(item._id)}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-28 sm:w-28"
                    aria-label={item.title}
                  >
                    {image ? (
                      <Image src={image} alt={item.title} fill unoptimized sizes="112px" className="object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-slate-400">
                        <ImageOff size={24} aria-hidden="true" />
                      </span>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/shop/product/${encodeURIComponent(item._id)}`}
                      className="line-clamp-2 font-semibold text-slate-900 hover:text-emerald-700"
                    >
                      {item.title}
                    </Link>
                    {item.category ? (
                      <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-emerald-700">
                        {item.category}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-sm text-slate-500">{formatPKR(item.price)} each</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="flex items-center rounded-full border border-slate-300">
                        <button
                          type="button"
                          onClick={() => setQuantity(item._id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="flex h-10 w-10 items-center justify-center rounded-l-full hover:bg-slate-50 disabled:opacity-40"
                        >
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold" aria-label={`Quantity ${item.quantity}`}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item._id, item.quantity + 1)}
                          disabled={item.quantity >= MAX_QUANTITY}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="flex h-10 w-10 items-center justify-center rounded-r-full hover:bg-slate-50 disabled:opacity-40"
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item._id)}
                        className="flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={15} aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                  <p className="shrink-0 font-bold text-slate-900">
                    {formatPKR(item.price * item.quantity)}
                  </p>
                </article>
              );
            })}
            <div className="flex flex-wrap justify-between gap-3">
              <Link href="/shop/search" className="btn-secondary">
                <ArrowLeft size={16} aria-hidden="true" /> Continue shopping
              </Link>
              <button
                type="button"
                onClick={() => update([])}
                className="flex min-h-11 items-center rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Clear cart
              </button>
            </div>
          </section>

          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-32" aria-label="Order summary">
            <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Items</dt>
                <dd>{totalItems}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd>{formatPKR(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery</dt>
                <dd>Calculated at checkout</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                <dt>Subtotal</dt>
                <dd className="text-emerald-700">{formatPKR(subtotal)}</dd>
              </div>
            </dl>
            <Link href="/shop/checkout" className="btn-primary mt-6 w-full">
              Proceed to checkout
            </Link>
            <ul className="mt-5 space-y-2 text-xs text-slate-500">
              <li className="flex items-center gap-2">
                <Banknote size={15} className="text-emerald-600" aria-hidden="true" /> Cash on delivery available
              </li>
              <li className="flex items-center gap-2">
                <Truck size={15} className="text-emerald-600" aria-hidden="true" /> Pakistan-wide delivery in 3–5 days
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-emerald-600" aria-hidden="true" /> 7-day easy returns
              </li>
            </ul>
          </aside>
        </div>
      )}
    </main>
  );
}
