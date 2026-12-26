
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  Boxes,
  AlertTriangle,
  ShoppingCart,
  RefreshCw,
  ClipboardList,
  Wallet,
  TrendingUp,
  Clock,
  Truck,
  Receipt,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-PK");

const formatCurrency = (value) =>
  `Rs. ${formatNumber(value)}`;

const getArray = (result, keys = []) => {
  if (Array.isArray(result)) return result;

  for (const key of keys) {
    const value = result?.data?.[key] ?? result?.[key];

    if (Array.isArray(value)) return value;
  }

  if (Array.isArray(result?.data)) return result.data;

  return [];
};

const getNumber = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== "") {
      const number = Number(value);

      if (Number.isFinite(number)) return number;
    }
  }

  return 0;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrder: 0,
    totalSales: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalExpense: 0,
    totalNetProfit: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Dashboard Statistics
  const loadDashboardStats = useCallback(async () => {
    try {
      // Fetch Orders Only
      const orderResult = await apiRequest("/orders", {
        method: "GET",
        includeAuth: true,
      });

      // Extract Orders Array
      const orders = getArray(orderResult, [
        "orders",
        "items",
      ]);

      // Order Statistics
      let totalSales = 0;
      let totalExpense = 0;
      let pendingOrders = 0;
      let deliveredOrders = 0;

      orders.forEach((order) => {
        const status = String(
          order.status ?? order.orderStatus ?? ""
        ).toLowerCase().trim();

        // Pending Orders
        if (["pending", "processing"].includes(status)) {
          pendingOrders++;
        }

        // Delivered Orders
        if (["delivered", "completed"].includes(status)) {
          deliveredOrders++;

          const items = Array.isArray(order.items)
            ? order.items
            : Array.isArray(order.products)
              ? order.products
              : [];

          let itemsSales = 0;
          let itemsExpense = 0;

          items.forEach((item) => {
            const quantity = getNumber(item.quantity);

            const product = item.product || {};

            const sellingPrice = getNumber(
              item.price,
              item.salePrice,
              item.sellingPrice,
              product.price,
              product.salePrice
            );

            const purchasePrice = getNumber(
              item.purchasePrice,
              item.costPrice,
              item.buyingPrice,
              product.purchasePrice,
              product.costPrice
            );

            itemsSales += sellingPrice * quantity;
            itemsExpense += purchasePrice * quantity;
          });

          // Use Order Total if Available
          const orderSales = getNumber(
            order.totalAmount,
            order.totalPrice,
            order.grandTotal,
            order.total,
            itemsSales
          );

          totalSales += orderSales;
          totalExpense += itemsExpense;
        }
      });

      // Net Profit
      const totalNetProfit = totalSales - totalExpense;

      // Update Dashboard
      setStats({
        totalOrder: orders.length,
        totalSales,
        pendingOrders,
        deliveredOrders,
        totalExpense,
        totalNetProfit,
      });

    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.message || "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, []);
  const fetchDashboardStats = useCallback(() => {
    loadDashboardStats();
  }, [loadDashboardStats]);

  // Load Dashboard
  useEffect(() => {
    const run = () => fetchDashboardStats();
    run();
  }, [fetchDashboardStats]);

  // Dashboard Cards
  const cards = [
    {
      title: "Total Orders",
      value: stats.totalOrder,
      description: "All received orders",
      icon: ClipboardList,
      color: "indigo",
    },
    {
      title: "Total Sales",
      value: formatCurrency(stats.totalSales),
      description: "Sales from delivered orders",
      icon: Wallet,
      color: "green",
    },
    {
      title: "Orders Pending",
      value: stats.pendingOrders,
      description: "Pending and processing orders",
      icon: Clock,
      color: "orange",
    },
    {
      title: "Delivered Orders",
      value: stats.deliveredOrders,
      description: "Successfully completed orders",
      icon: Truck,
      color: "blue",
    },
    {
      title: "Total Expense",
      value: formatCurrency(stats.totalExpense),
      description: "Purchase cost of delivered products",
      icon: Receipt,
      color: "red",
    },
    {
      title: "Total Net Profit",
      value: formatCurrency(stats.totalNetProfit),
      description: "Total sales minus purchase expenses",
      icon: TrendingUp,
      color: "green",
    },
  ];

  // Card Colors
  const colors = {
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    red: "bg-red-100 text-red-600",
    indigo: "bg-indigo-100 text-indigo-600",
  };

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6">

      {/* Dashboard Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Welcome to Markaz. Manage your store from here.
          </p>
        </div>

        <button
          onClick={() => { setLoading(true); setError(""); fetchDashboardStats(); }}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-3 font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>

      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <p className="font-semibold">
            Dashboard Error
          </p>

          <p className="mt-1 text-sm">
            {error}
          </p>

          <button
            onClick={() => { setLoading(true); setError(""); fetchDashboardStats(); }}
            className="mt-3 text-sm font-semibold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >

              <div className="flex items-center justify-between gap-3">

                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-3 break-words text-2xl font-bold text-gray-900 sm:text-3xl">
                    {loading ? "..." : card.value}
                  </h3>
                </div>

                <div
                  className={`shrink-0 rounded-xl p-4 ${colors[card.color]}`}
                >
                  <Icon size={27} />
                </div>

              </div>

              <p className="mt-4 text-sm text-gray-400">
                {card.description}
              </p>

            </div>
          );
        })}

      </div>

      {/* Financial Summary */}
      <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-gray-800">
          Financial Summary
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">

          <div>
            <p className="text-sm text-gray-500">
              Total Sales
            </p>

            <h3 className="mt-2 text-2xl font-bold text-blue-900">
              {loading
                ? "Loading..."
                : formatCurrency(stats.totalSales)}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Total Expense
            </p>

            <h3 className="mt-2 text-2xl font-bold text-red-600">
              {loading
                ? "Loading..."
                : formatCurrency(stats.totalExpense)}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Net Profit
            </p>

            <h3
              className={`mt-2 text-2xl font-bold ${
                stats.totalNetProfit >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {loading
                ? "Loading..."
                : formatCurrency(stats.totalNetProfit)}
            </h3>
          </div>

        </div>

      </div>

    </main>
  );
}
