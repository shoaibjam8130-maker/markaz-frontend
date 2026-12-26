"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ImageOff,
  LogIn,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import { apiRequest, resolveAssetUrl } from "@/lib/api";
import { formatPKR, readCart, saveOrder, useCart, writeCart } from "@/lib/store";

const DELIVERY_CHARGES = 200;
const WHATSAPP_PATTERN = /^03\d{2}-\d{7}$/;

export default function CheckoutPage() {
  const { items: cart, loaded } = useCart();
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const submitting = useRef(false);
  const [form, setForm] = useState({ fullName: "", whatsapp: "", address: "" });

  useEffect(() => {
    writeCart(readCart());
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharges = cart.length ? DELIVERY_CHARGES : 0;
  const total = subtotal + deliveryCharges;

  const updateField = (event) => {
    const { name, value } = event.target;
    if (name === "whatsapp") {
      const digits = value.replace(/\D/g, "").slice(0, 11);
      setForm((current) => ({
        ...current,
        whatsapp: digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits,
      }));
      return;
    }
    setForm((current) => ({ ...current, [name]: value }));
  };

  async function handlePlaceOrder(event) {
    event.preventDefault();
    if (submitting.current) return; // double-submit guard
    setError("");
    setNeedsLogin(false);

    // Validate the form and cart before asking for login, so guests see
    // real validation errors first instead of a login dead-end.
    if (!form.fullName.trim() || !form.whatsapp.trim() || !form.address.trim()) {
      return setError("Please fill in all required fields.");
    }
    if (!WHATSAPP_PATTERN.test(form.whatsapp)) {
      return setError("Enter a valid WhatsApp number, for example 0300-1234567.");
    }
    if (cart.length === 0) return setError("Your cart is empty.");

    if (!localStorage.getItem("authToken")) {
      setNeedsLogin(true);
      return setError("Please log in to place your order — your cart will be kept.");
    }

    submitting.current = true;
    setLoading(true);
    try {
      const products = cart.map((item) => ({
        productId: item._id,
        title: item.title,
        image: item.image || "",
        price: item.price,
        quantity: item.quantity,
        total: item.price * item.quantity,
      }));
      const result = await apiRequest("/orders/createOrder", {
        method: "POST",
        includeAuth: true,
        data: {
          customer: {
            fullName: form.fullName.trim(),
            whatsapp: form.whatsapp,
            address: form.address.trim(),
          },
          products,
          paymentMethod: "Cash on Delivery",
        },
        suppressErrorToast: true,
      });
      const order = result?.order || result?.data?.order || result?.data || result;
      const number = order?.orderNumber || order?.orderId || order?._id;
      if (!number) {
        throw new Error("Order placed, but no order number was returned. Please check My orders.");
      }
      saveOrder({
        ...order,
        orderNumber: number,
        customer: order.customer || {
          fullName: form.fullName.trim(),
          whatsapp: form.whatsapp,
          address: form.address.trim(),
        },
        products: order.products || products,
        subtotal: order.subtotal ?? subtotal,
        deliveryCharges: order.deliveryCharges ?? deliveryCharges,
        total: order.total ?? total,
        paymentMethod: order.paymentMethod || "Cash on Delivery",
        orderStatus: order.orderStatus || order.status || "Pending",
        createdAt: order.createdAt || new Date().toISOString(),
      });
      writeCart([]);
      setOrderNumber(String(number));
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        setNeedsLogin(true);
        setError("Your login session has expired. Please log in again — your cart is saved.");
      } else {
        setError(err?.message || "Unable to place your order. Please try again.");
      }
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  if (!loaded) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-10" role="status" aria-label="Loading checkout">
        <div className="skeleton h-9 w-48 rounded-lg" />
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="skeleton h-80 rounded-3xl lg:col-span-2" />
          <div className="skeleton h-80 rounded-3xl" />
        </div>
      </main>
    );
  }

  if (orderNumber) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={64} className="mx-auto text-emerald-600" aria-hidden="true" />
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            Order placed
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Thank you for shopping with Markaz. Pay cash when your order arrives.
          </p>
          <div className="mt-6 rounded-2xl bg-emerald-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Order number
            </p>
            <p className="mt-1 break-all text-xl font-extrabold text-emerald-800">{orderNumber}</p>
          </div>
          <Link href="/shop/orders" className="btn-primary mt-6 w-full">
            View my orders
          </Link>
          <Link href="/shop/search" className="btn-secondary mt-3 w-full">
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-12 text-center">
        <ShoppingBag size={56} className="text-slate-300" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">Add products before proceeding to checkout.</p>
        <Link href="/shop/search" className="btn-primary mt-6">
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/shop/cart" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-emerald-700">
        <ArrowLeft size={16} aria-hidden="true" /> Back to cart
      </Link>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">
        Cash on delivery — pay when your order arrives.
      </p>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid items-start gap-6 lg:grid-cols-3" noValidate>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2" aria-label="Delivery details">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <User size={20} className="text-emerald-600" aria-hidden="true" />
            Delivery details
          </h2>
          <div className="mt-5 space-y-5">
            <div>
              <label htmlFor="checkout-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full name *
              </label>
              <input
                id="checkout-name"
                name="fullName"
                type="text"
                autoComplete="name"
                className="input"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={updateField}
                required
              />
            </div>
            <div>
              <label htmlFor="checkout-whatsapp" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Phone size={15} className="text-emerald-600" aria-hidden="true" /> WhatsApp number *
              </label>
              <input
                id="checkout-whatsapp"
                name="whatsapp"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                className="input"
                placeholder="0300-1234567"
                value={form.whatsapp}
                onChange={updateField}
                maxLength={12}
                pattern="03[0-9]{2}-[0-9]{7}"
                aria-describedby="checkout-whatsapp-hint"
                required
              />
              <p id="checkout-whatsapp-hint" className="mt-1.5 text-xs text-slate-500">
                11 digits, for example 0300-1234567. We confirm orders on WhatsApp.
              </p>
            </div>
            <div>
              <label htmlFor="checkout-address" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <MapPin size={15} className="text-emerald-600" aria-hidden="true" /> Complete address *
              </label>
              <textarea
                id="checkout-address"
                name="address"
                autoComplete="street-address"
                className="input resize-none"
                placeholder="House number, street, area, city"
                rows={3}
                value={form.address}
                onChange={updateField}
                required
              />
            </div>
          </div>

          {error ? (
            <div role="alert" aria-live="polite" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>
              {needsLogin ? (
                <Link
                  href="/auth/login?next=/shop/checkout"
                  className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
                >
                  <LogIn size={15} aria-hidden="true" /> Log in to continue
                </Link>
              ) : null}
            </div>
          ) : null}
        </section>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-32" aria-label="Order summary">
          <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
          <ul className="mt-4 space-y-4">
            {cart.map((item) => {
              const image = resolveAssetUrl(item.image);
              return (
                <li key={item._id} className="flex gap-3">
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {image ? (
                      <Image src={image} alt={item.title} fill unoptimized sizes="64px" className="object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-slate-400">
                        <ImageOff size={20} aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-medium text-slate-800">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">Quantity {item.quantity}</span>
                    <span className="mt-0.5 block text-sm font-bold text-slate-900">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <dt>Subtotal</dt>
              <dd>{formatPKR(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-slate-600">
              <dt>Delivery charges</dt>
              <dd>{formatPKR(deliveryCharges)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
              <dt>Total</dt>
              <dd className="text-emerald-700">{formatPKR(total)}</dd>
            </div>
          </dl>
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
            <ShoppingBag size={18} aria-hidden="true" />
            {loading ? "Placing order…" : "Place order"}
          </button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <Banknote size={15} className="text-emerald-600" aria-hidden="true" />
            Cash on delivery
            <span aria-hidden="true">·</span>
            <ShieldCheck size={15} className="text-emerald-600" aria-hidden="true" />
            7-day returns
          </p>
        </aside>
      </form>
    </main>
  );
}
