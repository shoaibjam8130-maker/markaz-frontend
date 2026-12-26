
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Package,
  Search,
  Plus,
  RefreshCw,
  Image as ImageIcon,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  LogIn,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { apiRequest, resolveAssetUrl } from "@/lib/api";

// Image URLs come from the shared resolver in lib/api (single source
// of truth for the backend origin).
const getProductImageUrl = resolveAssetUrl;

// ==========================================
// NORMALIZE PRODUCT RESPONSE
// ==========================================

function extractProducts(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.products)) {
    return response.products;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.products)) {
    return response.data.products;
  }

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  return [];
}

// ==========================================
// PRODUCT IMAGE COMPONENT
// ==========================================

function ProductImage({ image, title }) {
  const [imageError, setImageError] = useState(false);

  const imageUrl = getProductImageUrl(image);

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
      {imageUrl && !imageError ? (
        <Image
          src={imageUrl}
          alt={title || "Product"}
          width={56}
          height={56}
          unoptimized
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <ImageIcon size={24} className="text-gray-400" />
      )}
    </div>
  );
}

// ==========================================
// MAIN PRODUCT PAGE
// ==========================================

export default function ProductPage() {
  const router = useRouter();

  // Product states
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Delete modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // ========================================
  // FETCH ALL PRODUCTS
  // ========================================

  const loadProducts = useCallback(async () => {
    try {
      const response = await apiRequest("/products", {
        method: "GET",

        // Admin product management requires authentication.
        includeAuth: true,

        suppressErrorToast: true,
      });

      console.log("Products API Response:", response);

      const productList = extractProducts(response);

      setProducts(productList);
    } catch (err) {
      console.error("Fetch Products Error:", err);

      setProducts([]);

      if (
        err.isAuthSessionError ||
        err.status === 401 ||
        err.status === 403
      ) {
        setError(
          "Your login session has expired. Please log in again."
        );
      } else {
        setError(
          err.message || "Unable to fetch products. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);
  const fetchProducts = useCallback(() => {
    loadProducts();
  }, [loadProducts]);

  // ========================================
  // LOAD PRODUCTS ON PAGE MOUNT
  // ========================================

  useEffect(() => {
    const run = () => fetchProducts();
    run();
  }, [fetchProducts]);

  // ========================================
  // SEARCH PRODUCTS
  // ========================================

  const filteredProducts = products.filter((product) => {
    const searchText = [
      product.title,
      product.category,
      product.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.trim().toLowerCase());
  });

  // ========================================
  // OPEN DELETE MODAL
  // ========================================

  const openDeleteModal = (product) => {
    setSelectedProduct(product);
    setDeleteError("");
    setShowDeleteModal(true);
  };

  // ========================================
  // CLOSE DELETE MODAL
  // ========================================

  const closeDeleteModal = () => {
    if (deleting) return;

    setShowDeleteModal(false);
    setSelectedProduct(null);
    setDeleteError("");
  };

  // ========================================
  // DELETE PRODUCT
  // ========================================

  const handleDeleteProduct = async () => {
    if (!selectedProduct?._id || deleting) {
      return;
    }

    try {
      setDeleting(true);
      setDeleteError("");

      const productId = encodeURIComponent(
        selectedProduct._id
      );

      const response = await apiRequest(
        `/products/deleteProduct/${encodeURIComponent(productId)}`,
        {
          method: "DELETE",
          includeAuth: true,
          suppressErrorToast: true,
        }
      );

      console.log("Delete Product Response:", response);

      // Remove deleted product from the list
      setProducts((previousProducts) =>
        previousProducts.filter(
          (product) =>
            product._id !== selectedProduct._id
        )
      );

      setShowDeleteModal(false);
      setSelectedProduct(null);

    } catch (err) {
      console.error("Delete Product Error:", err);

      if (
        err.isAuthSessionError ||
        err.status === 401 ||
        err.status === 403
      ) {
        setDeleteError(
          "Your session has expired. Please log in again."
        );
      } else {
        setDeleteError(
          err.message || "Unable to delete this product."
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  // ========================================
  // EDIT PRODUCT
  // ========================================

  const handleEditProduct = (product) => {
    if (!product?._id) {
      return;
    }

    router.push(
      `/AdminDashboard/Product/Edit/${encodeURIComponent(
        product._id
      )}`
    );
  };

  // ========================================
  // LOGIN REDIRECT
  // ========================================

  const handleLogin = () => {
    router.push("/auth/login");
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="w-full">

      {/* PAGE HEADER */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Products
          </h1>

          <p className="mt-2 text-gray-600">
            Add and manage store products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          {/* REFRESH BUTTON */}

          <button
            type="button"
            onClick={() => { setLoading(true); setError(""); fetchProducts(); }}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {/* ADD PRODUCT BUTTON */}

          <button
            type="button"
            onClick={() =>
              router.push(
                "/AdminDashboard/Product/CreateProduct"
              )
            }
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-white transition hover:bg-blue-800"
          >
            <Plus size={18} />
            Add Product
          </button>

        </div>
      </div>

      {/* PRODUCTS CONTAINER */}

      <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">

        {/* SEARCH */}

        <div className="relative mb-5 max-w-sm">

          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* PRODUCT TABLE */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[750px] text-left text-sm">

            <thead className="bg-gray-50 text-gray-600">

              <tr>
                <th className="p-3">Image</th>
                <th className="p-3">Product</th>
                <th className="p-3">Price</th>
                <th className="p-3">Category</th>
                <th className="p-3">Group</th>
                <th className="p-3">Action</th>
              </tr>

            </thead>

            <tbody>

              {/* LOADING */}

              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-gray-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw
                        size={18}
                        className="animate-spin"
                      />
                      Loading products...
                    </div>
                  </td>
                </tr>

              ) : error ? (

                /* ERROR */

                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-red-600"
                  >
                    <p>{error}</p>

                    {error.toLowerCase().includes("session") ? (
                      <button
                        type="button"
                        onClick={handleLogin}
                        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
                      >
                        <LogIn size={17} />
                        Login Again
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setLoading(true); setError(""); fetchProducts(); }}
                        className="mt-3 font-semibold text-blue-700 hover:underline"
                      >
                        Retry
                      </button>
                    )}
                  </td>
                </tr>

              ) : filteredProducts.length > 0 ? (

                /* PRODUCT LIST */

                filteredProducts.map((product) => (

                  <tr
                    key={product._id}
                    className="border-b border-gray-200 transition hover:bg-gray-50"
                  >

                    {/* IMAGE */}

                    <td className="p-3">
                      <ProductImage
                        key={product.image || product._id}
                        image={product.image}
                        title={product.title}
                      />
                    </td>

                    {/* PRODUCT TITLE */}

                    <td className="p-3 font-medium text-gray-900">
                      {product.title || "Untitled Product"}
                    </td>

                    {/* PRICE */}

                    <td className="p-3 text-gray-700">
                      Rs.{" "}
                      {Number(
                        product.price || 0
                      ).toLocaleString("en-PK")}
                    </td>

                    {/* CATEGORY */}

                    <td className="p-3 text-gray-600">
                      {product.category || "—"}
                    </td>

                    {/* GROUP */}

                    <td className="p-3 text-gray-600">
                      {product.group || "—"}
                    </td>

                    {/* ACTIONS */}

                    <td className="p-3">

                      <div className="flex items-center gap-2">

                        {/* EDIT */}

                        <button
                          type="button"
                          title="Edit Product"
                          onClick={() =>
                            handleEditProduct(product)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          title="Delete Product"
                          onClick={() =>
                            openDeleteModal(product)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                /* EMPTY STATE */

                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-gray-500"
                  >
                    {search
                      ? "No matching products found."
                      : "No products found in database."}
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* TOTAL PRODUCTS */}

        <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
          <Package size={18} />
          Total products: {products.length}
        </div>

      </div>

      {/* ================================== */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ================================== */}

      {showDeleteModal && selectedProduct && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeDeleteModal}
        >

          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="mb-5 flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100">
                  <AlertTriangle
                    size={23}
                    className="text-red-600"
                  />
                </div>

                <h2 className="text-xl font-bold text-gray-900">
                  Delete Product
                </h2>

              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>

            </div>

            {/* MODAL MESSAGE */}

            <div className="mb-6">

              <p className="text-gray-700">
                Are you sure you want to delete this product?
              </p>

              <p className="mt-2 font-semibold text-gray-900">
                {selectedProduct.title || "Untitled Product"}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                This action cannot be undone.
              </p>

            </div>

            {/* DELETE ERROR */}

            {deleteError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {deleteError}
              </div>
            )}

            {/* MODAL BUTTONS */}

            <div className="flex justify-end gap-3">

              {/* CANCEL */}

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
              >
                No
              </button>

              {/* CONFIRM DELETE */}

              <button
                type="button"
                onClick={handleDeleteProduct}
                disabled={deleting}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {deleting ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Yes, Delete
                  </>
                )}

              </button>

            </div>

          </div>

        </div>

      )}

    </section>
  );
}
