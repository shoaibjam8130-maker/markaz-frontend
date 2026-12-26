
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShoppingBag,
  RefreshCw,
  Search,
  Eye,
  X,
  Package,
  Phone,
  MapPin,
  Calendar,
  Truck,
  CreditCard,
  User,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { apiRequest, resolveAssetUrl } from "@/lib/api";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  // Fetch all orders
  const loadOrders = useCallback(async () => {
    try {
      const result = await apiRequest("/orders", {
        method: "GET",
        includeAuth: true,
        suppressErrorToast: true,
      });

      const orderData = Array.isArray(result)
        ? result
        : result.orders ||
          result.data?.orders ||
          result.data ||
          [];

      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (err) {
      setError(err.message || "Unable to fetch orders.");
    } finally {
      setLoading(false);
    }
  }, []);
  const fetchOrders = useCallback(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    const run = () => fetchOrders();
    run();
  }, [fetchOrders]);

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const result = await apiRequest(
        `/orders/${encodeURIComponent(orderId)}/status`,
        {
          method: "PATCH",
          includeAuth: true,
          data: { orderStatus: newStatus },
          suppressErrorToast: true,
        }
      );

      const savedStatus =
        result.order?.orderStatus ||
        result.data?.order?.orderStatus ||
        newStatus;

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: savedStatus }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous?._id === orderId
          ? { ...previous, orderStatus: savedStatus }
          : previous
      );
    } catch (err) {
      setError(err.message || "Status update failed.");
    } finally {
      setUpdatingId("");
    }
  };

  // Format currency
  const formatPrice = (value) => {
    return `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;
  };

  // Format date
  const formatDate = (value) => {
    if (!value) return "N/A";

    return new Date(value).toLocaleString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Status colors
  const getStatusStyle = (status) => {
    const styles = {
      Pending: "bg-yellow-100 text-yellow-700",
      Confirmed: "bg-blue-100 text-blue-700",
      Processing: "bg-purple-100 text-purple-700",
      Shipped: "bg-indigo-100 text-indigo-700",
      Delivered: "bg-green-100 text-green-700",
      Cancelled: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  // Search orders
  const filteredOrders = orders.filter((order) => {
    const keyword = search.toLowerCase();

    return (
      order.orderNumber?.toLowerCase().includes(keyword) ||
      order.customer?.fullName?.toLowerCase().includes(keyword) ||
      order.customer?.whatsapp?.includes(keyword) ||
      order.orderStatus?.toLowerCase().includes(keyword) ||
      order.products?.some((product) =>
        product.title?.toLowerCase().includes(keyword)
      )
    );
  });

  // Statistics
  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "Pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.orderStatus === "Cancelled"
  ).length;

  const totalRevenue = orders
    .filter((order) => order.orderStatus !== "Cancelled")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-16 md:p-8">

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Orders Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View and manage all customer orders.
          </p>
        </div>

        <button
          onClick={() => { setLoading(true); setError(""); fetchOrders(); }}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {orders.length}
              </h2>
            </div>
            <ShoppingBag size={30} className="text-blue-600" />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Orders</p>
              <h2 className="mt-2 text-2xl font-bold text-yellow-600">
                {pendingOrders}
              </h2>
            </div>
            <Clock size={30} className="text-yellow-500" />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Delivered Orders</p>
              <h2 className="mt-2 text-2xl font-bold text-green-600">
                {deliveredOrders}
              </h2>
            </div>
            <CheckCircle size={30} className="text-green-500" />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Cancelled Orders</p>
              <h2 className="mt-2 text-2xl font-bold text-red-600">
                {cancelledOrders}
              </h2>
            </div>
            <XCircle size={30} className="text-red-500" />
          </div>
        </div>
      </div>

      {/* Revenue */}
      <div className="mb-7 rounded-xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">
          Total Order Value (excluding cancelled orders)
        </p>
        <h2 className="mt-2 text-2xl font-bold text-blue-600">
          {formatPrice(totalRevenue)}
        </h2>
      </div>

      {/* Search */}
      <div className="mb-5 flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-sm">
        <Search size={20} className="text-gray-400" />

        <input
          type="text"
          placeholder="Search order, customer, WhatsApp or product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        {loading ? (
          <div className="flex justify-center gap-3 p-12 text-gray-500">
            <RefreshCw className="animate-spin" size={22} />
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag
              size={48}
              className="mx-auto mb-3 text-gray-300"
            />
            <h3 className="font-semibold text-gray-700">
              No Orders Found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-[6px]">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-5 py-4">Order Number</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Products</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Subtotal</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">

                    <td className="px-5 py-4 font-semibold text-blue-600">
                      {order.orderNumber || order._id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {order.customer?.fullName || "N/A"}
                      </p>
                      <p className="mt-1 text-[6px] text-gray-500">
                        {order.customer?.whatsapp || "N/A"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {order.products?.length || 0} item(s)
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      {formatPrice(order.subtotal)}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatPrice(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <p>{order.paymentMethod || "N/A"}</p>
                      <span className="text-[6px] text-gray-500">
                        {order.paymentStatus || "Unpaid"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={order.orderStatus || "Pending"}
                        disabled={updatingId === order._id}
                        onChange={(e) =>
                          updateOrderStatus(order._id, e.target.value)
                        }
                        className={`rounded-lg border-0 px-3 py-2 text-[6px] font-semibold outline-none ${getStatusStyle(order.orderStatus)}`}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-blue-600 hover:bg-blue-100"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-5">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Order Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedOrder.orderNumber || selectedOrder._id}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-6 p-5">

              {/* Customer */}
              <section>
                <h3 className="mb-3 font-semibold text-gray-800">
                  Customer Information
                </h3>

                <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                  <p className="flex items-center gap-2 text-sm">
                    <User size={17} />
                    {selectedOrder.customer?.fullName || "N/A"}
                  </p>

                  <p className="flex items-center gap-2 text-sm">
                    <Phone size={17} />
                    {selectedOrder.customer?.whatsapp || "N/A"}
                  </p>

                  <p className="flex items-start gap-2 text-sm sm:col-span-2">
                    <MapPin size={17} className="shrink-0" />
                    {selectedOrder.customer?.address || "N/A"}
                  </p>

                  <p className="flex items-center gap-2 text-sm sm:col-span-2">
                    <Calendar size={17} />
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
              </section>

              {/* Products */}
              <section>
                <h3 className="mb-3 font-semibold text-gray-800">
                  Ordered Products
                </h3>

                <div className="space-y-3">
                  {selectedOrder.products?.map((product, index) => (
                    <div
                      key={product.productId || index}
                      className="flex flex-wrap items-center gap-4 rounded-xl border p-3"
                    >
                      {product.image ? (
                        <Image
                          src={resolveAssetUrl(product.image)}
                          alt={product.title || "Product"}
                          width={64}
                          height={64}
                          unoptimized
                          className="h-16 w-16 rounded-lg border object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100">
                          <Package className="text-gray-400" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-800">
                          {product.title}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          Product ID: {String(product.productId || "N/A")}
                        </p>

                        <p className="text-sm text-gray-500">
                          Quantity: {product.quantity}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          Unit Price
                        </p>
                        <p className="font-medium">
                          {formatPrice(product.price)}
                        </p>
                        <p className="mt-1 font-bold text-blue-600">
                          {formatPrice(product.total)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Amount Summary */}
              <section className="rounded-xl bg-gray-50 p-5">
                <h3 className="mb-3 font-semibold text-gray-800">
                  Order Summary
                </h3>

                <div className="flex justify-between py-2 text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>

                <div className="flex justify-between py-2 text-sm">
                  <span>Delivery Charges</span>
                  <span>{formatPrice(selectedOrder.deliveryCharges)}</span>
                </div>

                <div className="mt-2 flex justify-between border-t pt-3 text-lg font-bold">
                  <span>Grand Total</span>
                  <span className="text-blue-600">
                    {formatPrice(selectedOrder.total)}
                  </span>
                </div>
              </section>

              {/* Payment */}
              <section className="rounded-xl border p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                  <CreditCard size={19} />
                  Payment Information
                </h3>

                <p className="text-sm text-gray-600">
                  Payment Method: {selectedOrder.paymentMethod}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Payment Status: {selectedOrder.paymentStatus}
                </p>
              </section>

              {/* Order Status */}
              <section className="rounded-xl border p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                  <Truck size={19} />
                  Update Order Status
                </h3>

                <select
                  value={selectedOrder.orderStatus || "Pending"}
                  disabled={updatingId === selectedOrder._id}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder._id, e.target.value)
                  }
                  className={`w-full rounded-lg border px-4 py-3 text-sm font-semibold outline-none ${getStatusStyle(selectedOrder.orderStatus)}`}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === selectedOrder._id && (
                  <p className="mt-2 text-xs text-blue-600">
                    Updating order status...
                  </p>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
