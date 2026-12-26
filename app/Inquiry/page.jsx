"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Package, Phone, Search } from "lucide-react";
import { formatPKR, readOrders } from "@/lib/store";

/**
 * Order inquiry against orders saved on this device. The previous
 * version always showed a fake "submitted successfully" message
 * without checking anything.
 */
export default function InquiryPage() {
  const [form, setForm] = useState({ orderNumber: "", phone: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const digits = (value) => String(value || "").replace(/\D/g, "");

  function handleSubmit(event) {
    event.preventDefault();
    setResult(null);
    setError("");
    const orderNumber = form.orderNumber.trim().toLowerCase();
    const phone = digits(form.phone);
    if (!orderNumber || phone.length < 10) {
      return setError("Enter your order number and the WhatsApp number used at checkout.");
    }
    const match = readOrders().find((order) => {
      const numbers = [order.orderNumber, order.orderId, order._id]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());
      const customerPhone = digits(order.customer?.whatsapp);
      return numbers.includes(orderNumber) && customerPhone.endsWith(phone.slice(-10));
    });
    if (!match) {
      return setError(
        "We could not find that order on this device. Check the order number and phone, or view My orders."
      );
    }
    setResult(match);
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <span className="inline-block rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
          Order inquiry
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          Track your order
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
          Enter the order number from checkout and the WhatsApp number you used,
          and we will show the order saved on this device.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-5">
          <div>
            <label htmlFor="inquiry-order" className="mb-1.5 block text-sm font-medium text-slate-700">
              Order number *
            </label>
            <div className="relative">
              <Package size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="inquiry-order"
                type="text"
                className="input pl-11"
                placeholder="For example MKZ-…"
                value={form.orderNumber}
                onChange={update("orderNumber")}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="inquiry-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
              WhatsApp number *
            </label>
            <div className="relative">
              <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="inquiry-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                className="input pl-11"
                placeholder="0300-1234567"
                value={form.phone}
                onChange={update("phone")}
                required
              />
            </div>
          </div>
        </div>

        {error ? (
          <p role="alert" aria-live="polite" className="mt-5 rounded-xl bg-red-50 p-3.5 text-sm text-red-700">
            {error}{" "}
            <Link href="/shop/orders" className="font-semibold underline">
              View my orders
            </Link>
          </p>
        ) : null}

        {result ? (
          <div role="status" aria-live="polite" className="mt-5 rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900">
            <p className="flex items-center gap-2 font-bold">
              <CheckCircle2 size={18} aria-hidden="true" />
              Order {result.orderNumber || result.orderId || result._id} found
            </p>
            <dl className="mt-3 grid gap-2 sm:grid-cols-3">
              <div>
                <dt className="text-xs uppercase tracking-wide text-emerald-700">Status</dt>
                <dd className="font-semibold">{result.orderStatus || result.status || "Pending"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-emerald-700">Payment</dt>
                <dd className="font-semibold">
                  {result.paymentMethod || "Cash on Delivery"}
                  {result.paymentStatus ? ` · ${result.paymentStatus}` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-emerald-700">Total</dt>
                <dd className="font-semibold">{formatPKR(result.total)}</dd>
              </div>
            </dl>
            <Link href="/shop/orders" className="mt-4 inline-block font-semibold text-emerald-800 underline">
              See full order details
            </Link>
          </div>
        ) : null}

        <button type="submit" className="btn-primary mt-6 w-full">
          <Search size={17} aria-hidden="true" /> Find my order
        </button>
      </form>
    </main>
  );
}
