
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowLeft,
  Package,
  Upload,
  X,
  Loader2,
  Save,
  Star,
} from "lucide-react";

import { toast } from "react-hot-toast";
import { apiRequest, resolveAssetUrl } from "@/lib/api";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Extract arrays from different API response formats
const extractItems = (response, key) => {
  let result = response?.data ?? response;

  if (result?.data !== undefined) {
    result = result.data;
  }

  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.[key])) {
    return result[key];
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  if (Array.isArray(result?.data?.[key])) {
    return result.data[key];
  }

  return [];
};

// Extract only document names
const extractNames = (response, key) => {
  return [
    ...new Set(
      extractItems(response, key)
        .map((item) =>
          typeof item === "string"
            ? item.trim()
            : item?.name?.trim()
        )
        .filter(Boolean)
    ),
  ];
};

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();

  const productId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState([]);
  const [groups, setGroups] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "",
    group: "",
    description: "",
    ratingRate: "0",
    ratingCount: "0",
  });

  const [oldImage, setOldImage] = useState("");
  const [preview, setPreview] = useState("");
  const [imageFile, setImageFile] = useState(null);

  // Fetch category and group names
  useEffect(() => {
    let isMounted = true;

    const fetchDropdownOptions = async () => {
      try {
        const [categoryResponse, groupResponse] =
          await Promise.all([
            apiRequest("/categories", {
              method: "GET",
              includeAuth: true,
            }),
            apiRequest("/groups", {
              method: "GET",
              includeAuth: true,
            }),
          ]);

        const categoryNames = extractNames(
          categoryResponse,
          "categories"
        );

        const groupNames = extractNames(
          groupResponse,
          "groups"
        );

        if (isMounted) {
          setCategories(categoryNames);
          setGroups(groupNames);
        }

        console.log("Category names:", categoryNames);
        console.log("Group names:", groupNames);
      } catch (error) {
        console.error("Dropdown Fetch Error:", error);

        if (isMounted) {
          toast.error("Failed to load categories or groups.");
        }
      }
    };

    fetchDropdownOptions();

    return () => {
      isMounted = false;
    };
  }, []);

  // Convert backend image path into a usable URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (typeof image === "object") {
      image = image.url || image.path || "";
    }

    if (typeof image !== "string") return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("blob:")
    ) {
      return image;
    }

    return resolveAssetUrl(image);
  };

  // Fetch existing product
  const loadProduct = useCallback(async () => {
    try {
      const response = await apiRequest(
        `/products/getProductById/${encodeURIComponent(productId)}`,
        {
          method: "GET",
          includeAuth: true,
        }
      );

      const result = response?.data ?? response;

      const product =
        result?.product ||
        result?.data?.product ||
        result?.data ||
        result;

      if (!product || !(product._id || product.id)) {
        throw new Error(
          result?.message || "Product not found."
        );
      }

      setFormData({
        title: product.title || "",
        price: product.price ?? "",
        category: product.category || "",
        group: product.group || "",
        description: product.description || "",
        ratingRate: String(product.rating?.rate ?? 0),
        ratingCount: String(product.rating?.count ?? 0),
      });

      const imageURL = getImageUrl(product.image);

      setOldImage(imageURL);
      setPreview(imageURL);
      setImageFile(null);
    } catch (error) {
      console.error("Fetch Product Error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch product."
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);
  const fetchProduct = useCallback(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    const run = () => {
      if (productId) fetchProduct();
    };
    run();
  }, [productId, fetchProduct]);

  // Handle input and dropdown changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (
      file.type !== "image/webp" ||
      !file.name.toLowerCase().endsWith(".webp")
    ) {
      toast.error("Please select a WEBP image only.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    const imageURL = URL.createObjectURL(file);

    setImageFile(file);
    setPreview(imageURL);
  };

  // Remove newly selected image
  const handleRemoveImage = () => {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setImageFile(null);
    setPreview(oldImage);
  };

  // Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Product title is required.");
      return;
    }

    if (
      formData.price === "" ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      toast.error("Please enter a valid product price.");
      return;
    }

    const ratingRate = Number(formData.ratingRate);
    const ratingCount = Number(formData.ratingCount);

    if (
      !Number.isFinite(ratingRate) ||
      ratingRate < 0 ||
      ratingRate > 5
    ) {
      toast.error("Rating must be between 0 and 5.");
      return;
    }

    if (
      !Number.isInteger(ratingCount) ||
      ratingCount < 0
    ) {
      toast.error("Rating count must be a valid number.");
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      data.append("title", formData.title.trim());
      data.append("price", String(Number(formData.price)));
      data.append("category", formData.category.trim());
      data.append("group", formData.group.trim());
      data.append("description", formData.description);

      data.append(
        "rating[rate]",
        String(ratingRate)
      );

      data.append(
        "rating[count]",
        String(ratingCount)
      );

      if (imageFile) {
        data.append("image", imageFile);
      }

      const response = await apiRequest(
        `/products/updateProduct/${encodeURIComponent(productId)}`,
        {
          method: "PUT",
          data,
          includeAuth: true,
        }
      );

      console.log("Product Updated:", response);

      toast.success("Product updated successfully!");

      setTimeout(() => {
        router.push("/AdminDashboard/Product");
        router.refresh();
      }, 1000);
    } catch (error) {
      console.error("Update Product Error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-orange-500" />

          <p className="text-sm text-gray-500">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Page Header */}
        <div className="mb-7">
          <Link
            href="/AdminDashboard/Product"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3">
              <Package className="h-7 w-7 text-orange-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Update Product
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Update a product to your Markaz store.
              </p>
            </div>
          </div>
        </div>

        {/* Product Form */}
        <form onSubmit={handleSubmit}>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            {/* Product Information */}
            <div className="border-b border-gray-200 p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Product Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the basic product details.
                </p>
              </div>

              <div className="space-y-5">

                {/* Product Title */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Title <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter product title"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                {/* Price and Category */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  {/* Product Price */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Price (PKR) <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="Enter product price"
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  {/* Product Category Dropdown */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Category
                    </label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    >
                      <option value="">
                        Select Product Category
                      </option>

                      {formData.category &&
                        !categories.includes(formData.category) && (
                          <option value={formData.category}>
                            {formData.category}
                          </option>
                        )}

                      {categories.map((name, index) => (
                        <option key={`${name}-${index}`} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Product Group Dropdown */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Group
                    </label>

                    <select
                      name="group"
                      value={formData.group}
                      onChange={handleChange}
                      className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    >
                      <option value="">
                        Select Product Group
                      </option>

                      {formData.group &&
                        !groups.includes(formData.group) && (
                          <option value={formData.group}>
                            {formData.group}
                          </option>
                        )}

                      {groups.map((name, index) => (
                        <option key={`${name}-${index}`} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Product Image */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Image
                  </label>

                  <div className="rounded-xl border-2 border-dashed border-gray-300 p-5 hover:border-orange-400">
                    {preview ? (
                      <div className="flex flex-col items-center">
                        <div className="relative h-52 w-full max-w-sm overflow-hidden rounded-lg border bg-gray-50">
                          <Image
                            src={preview}
                            alt="Product image"
                            fill
                            unoptimized
                            sizes="384px"
                            className="object-contain"
                          />
                        </div>

                        <p className="mt-3 text-sm font-medium text-gray-700">
                          {imageFile?.name || "Current Product Image"}
                        </p>

                        {imageFile && (
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="mt-2 flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                          >
                            <X size={15} />
                            Remove New Image
                          </button>
                        )}
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center justify-center py-8 text-center">
                        <Upload className="mb-3 h-10 w-10 text-gray-400" />

                        <span className="text-sm font-semibold text-gray-700">
                          Click to upload product image
                        </span>

                        <span className="mt-1 text-xs text-gray-500">
                          Select an image from your computer
                        </span>

                        <span className="mt-3 text-xs font-medium text-orange-600">
                          WEBP only · Maximum 5 MB
                        </span>

                        <input
                          type="file"
                          accept=".webp,image/webp"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    )}

                    <div className="mt-4 flex justify-center">
                      <label className="cursor-pointer rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
                        <Upload className="mr-2 inline h-4 w-4" />

                        {preview ? "Change Image" : "Choose Image"}

                        <input
                          type="file"
                          accept=".webp,image/webp"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <p className="mt-3 text-center text-xs text-gray-400">
                      WEBP only · Maximum 5 MB
                    </p>
                  </div>
                </div>

                {/* Product Description */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Enter product description..."
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>
              </div>
            </div>

            {/* Product Rating */}
            <div className="border-b border-gray-200 p-6 sm:p-8">
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-orange-500" />

                  <h2 className="text-lg font-bold text-gray-900">
                    Product Rating
                  </h2>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  Set initial product rating details.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* Rating */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Rating (0 - 5)
                  </label>

                  <input
                    type="number"
                    name="ratingRate"
                    value={formData.ratingRate}
                    onChange={handleChange}
                    min="0"
                    max="5"
                    step="0.1"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                {/* Rating Count */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Rating Count
                  </label>

                  <input
                    type="number"
                    name="ratingCount"
                    value={formData.ratingCount}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 bg-gray-50 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
              <Link
                href="/AdminDashboard/Product"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Update Product
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
