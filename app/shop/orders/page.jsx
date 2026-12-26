"use client";

import Link from "next/link";
import { Package, ShoppingBag } from "lucide-react";
import { formatPKR, useOrders } from "@/lib/store";

function orderTitle(order) {
  return order.orderNumber || order.orderId || order._id || "Order";
}

export default function OrdersPage() {
  const { items: orders, loaded } = useOrders();

  return (
    <main className="mx-auto min-h-[60vh] max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        <Package size={26} className="text-emerald-600" aria-hidden="true" />
        My orders
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Orders placed on this device. Keep your order number for any inquiry.
      </p>

      {!loaded ? (
        <div className="mt-8 space-y-4" role="status" aria-label="Loading orders">
          <div className="skeleton h-32 rounded-2xl" />
          <div className="skeleton h-32 rounded-2xl" />
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <ShoppingBag size={40} className="mx-auto text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            When you place an order it will show up here with its order number.
          </p>
          <Link href="/shop/search" className="btn-primary mt-5">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order, index) => {
            const items = Array.isArray(order.products) ? order.products : [];
            const status = order.orderStatus || order.status || "Pending";
            const placed = order.createdAt
              ? new Date(order.createdAt).toLocaleString("en-PK", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";
            return (
              <li
                key={`${orderTitle(order)}-${index}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-slate-900">{orderTitle(order)}</h2>
                    {placed ? <p className="mt-0.5 text-xs text-slate-500">Placed {placed}</p> : null}
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {status}
                  </span>
                </div>
                {items.length ? (
                  <ul className="mt-4 divide-y divide-slate-100 text-sm">
                    {items.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-center justify-between gap-4 py-2">
                        <span className="min-w-0 truncate text-slate-700">
                          {item.title || item.name || "Product"}
                          <span className="text-slate-400"> × {item.quantity || 1}</span>
                        </span>
                        <span className="shrink-0 font-medium text-slate-900">
                          {formatPKR(item.total ?? Number(item.price || 0) * Number(item.quantity || 1))}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                  <span className="text-slate-500">
                    {order.paymentMethod || "Cash on Delivery"}
                    {order.paymentStatus ? ` · ${order.paymentStatus}` : ""}
                  </span>
                  <span className="font-bold text-slate-900">
                    Total {formatPKR(order.total)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
