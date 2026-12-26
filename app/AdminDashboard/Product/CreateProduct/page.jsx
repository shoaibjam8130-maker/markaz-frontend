
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowLeft,
  Package,
  Tag,
  DollarSign,
  Star,
  FileText,
  Plus,
  Loader2,
  CheckCircle,
  Upload,
  X,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

export default function CreateProductPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    purchase_price: "",
    description: "",
    category: "",
    group: "",
    rating: {
      rate: "0",
      count: "0",
    },
  });

  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  // Fetch category names for the Product Category dropdown
  useEffect(() => {
    let mounted = true;

    const fetchCategories = async () => {
      try {
        const response = await apiRequest("/categories", {
          method: "GET",
          includeAuth: true,
        });

        let categoryData = response?.data ?? response;
        if (categoryData?.data !== undefined) {
          categoryData = categoryData.data;
        }

        if (!Array.isArray(categoryData)) {
          categoryData =
            categoryData?.categories ??
            categoryData?.data?.categories ??
            categoryData?.data ??
            [];
        }

        const categoryNames = [
          ...new Set(
            categoryData
              .map((category) =>
                typeof category === "string"
                  ? category.trim()
                  : category?.name?.trim()
              )
              .filter(Boolean)
          ),
        ];

        if (mounted) setCategories(categoryNames);
      } catch (err) {
        console.error("Fetch Categories Error:", err);
        if (mounted) setCategories([]);
      }
    };

    fetchCategories();

    return () => {
      mounted = false;
    };
  }, []);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch Groups from Backend
  useEffect(() => {
    let mounted = true;

    const fetchGroups = async () => {
      try {
        setGroupsLoading(true);

        const response = await apiRequest("/groups", {
          method: "GET",
          includeAuth: true,
        });

        // Support different API response formats
        const groupData =
          Array.isArray(response)
            ? response
            : Array.isArray(response?.groups)
            ? response.groups
            : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.data?.groups)
            ? response.data.groups
            : Array.isArray(response?.result)
            ? response.result
            : [];

        // Only show Active Groups
        const activeGroups = groupData.filter(
          (group) =>
            !group.status ||
            String(group.status).toLowerCase() === "active"
        );

        if (mounted) {
          setGroups(activeGroups);
        }
      } catch (err) {
        console.error("Fetch Groups Error:", err);

        if (mounted) {
          setGroups([]);
        }
      } finally {
        if (mounted) {
          setGroupsLoading(false);
        }
      }
    };

    fetchGroups();

    return () => {
      mounted = false;
    };
  }, []);

  // Cleanup Image Preview
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle Normal Input Fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Rating Fields
  const handleRatingChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      rating: {
        ...prev.rating,
        [name]: value,
      },
    }));
  };

  // Handle Image Upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    const isWebP =
      file.type === "image/webp" &&
      file.name.toLowerCase().endsWith(".webp");

    if (!isWebP) {
      setError("Only WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Remove Image
  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit Product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Product title is required.");
      return;
    }

    const price = Number(formData.price);
    const purchase_price= Number(formData.purchase_price);
    const rate = Number(formData.rating.rate);
    const count = Number(formData.rating.count);

    if (
      formData.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      !formData.group.trim()
    ) {
      setError("Please select a product group.");
      return;
    }

    if (
      formData.rating.rate === "" ||
      !Number.isFinite(rate) ||
      rate < 0 ||
      rate > 5
    ) {
      setError("Rating must be between 0 and 5.");
      return;
    }

    if (
      formData.rating.count === "" ||
      !Number.isInteger(count) ||
      count < 0
    ) {
      setError(
        "Rating count must be a non-negative integer."
      );
      return;
    }

    if (
      imageFile &&
      (imageFile.type !== "image/webp" ||
        imageFile.size > MAX_FILE_SIZE)
    ) {
      setError(
        "Please select a valid WebP image under 5 MB."
      );
      return;
    }

    try {
      setLoading(true);

      const productData = new FormData();

      productData.append(
        "title",
        formData.title.trim()
      );

      productData.append("price", String(price));
      productData.append("purchase_price", String(purchase_price));
      productData.append(
        "description",
        formData.description.trim()
      );

      productData.append(
        "category",
        formData.category.trim()
      );

      // Save Selected Group Name
      productData.append(
        "group",
        formData.group.trim()
      );

      productData.append(
        "rating",
        JSON.stringify({
          rate,
          count,
        })
      );

      if (imageFile) {
        productData.append("image", imageFile);
      }

      await apiRequest("/products/createProduct", {
        method: "POST",
        body: productData,
        includeAuth: true,
      });

      setSuccess(true);

      setTimeout(() => {
        router.replace("/AdminDashboard/Product");
      }, 1800);

    } catch (err) {
      console.error("Create Product Error:", err);

      setError(
        err.message ||
          "Failed to create product. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100";

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <Link
          href="/AdminDashboard/Product"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Products
        </Link>

        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900">
            Create Product
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Add a new product to your Markaz store.
          </p>
        </div>

        {/* Product Form */}
        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-8"
        >

          {/* Product Information */}
          <div className="mb-7 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Package size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Product Information
              </h2>

              <p className="text-xs text-gray-500">
                Enter the basic product details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* Product Title */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Product Title *
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter product title"
                className={inputClass}
                required
              />
            </div>

            {/* Product Price */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Product Price (PKR) *
              </label>

              <div className="relative">
                <DollarSign
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
            </div>

            {/* Purchase Price */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                  Purchase price
              </label>

              <div className="relative">
                <Tag
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="text"
                  name="purchase_price"
                  value={formData.purchase_price}
                  onChange={handleChange}
                  placeholder="Enter Purchase Price"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            {/* Product Category */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Product Category
              </label>

              <div className="relative">
                <Tag
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`${inputClass} pl-10`}
                >
                  <option value="">Select Product Category</option>
                  {categories.map((name, index) => (
                    <option key={`${name}-${index}`} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Product Group Dropdown */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Product Group *
              </label>

              <div className="relative">
                <Tag
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <select
                  name="group"
                  value={formData.group}
                  onChange={handleChange}
                  className={`${inputClass} pl-10`}
                  required
                  disabled={groupsLoading}
                >
                  <option value="">
                    {groupsLoading
                      ? "Loading Groups..."
                      : "Select Product Group"}
                  </option>

                  {groups.map((group) => (
                    <option
                      key={group._id}
                      value={group.name}
                    >
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              {!groupsLoading && groups.length === 0 && (
                <p className="mt-2 text-xs text-red-500">
                  No active groups found. Please create an
                  active group first.
                </p>
              )}

              {!groupsLoading && groups.length > 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  Select a group from your Groups database.
                </p>
              )}
            </div>

          </div>

          {/* Product Image Upload */}
          <div className="mt-7">
            <label className="mb-3 block text-sm font-semibold text-gray-700">
              Product Image
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".webp,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {!imagePreview ? (
              <div
                onClick={() =>
                  fileInputRef.current?.click()
                }
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-blue-500 hover:bg-blue-50"
              >
                <div className="mb-4 rounded-full bg-blue-100 p-4 text-blue-600">
                  <Upload size={28} />
                </div>

                <p className="text-sm font-semibold text-gray-800">
                  Click to upload product image
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Select an image from your computer
                </p>

                <p className="mt-2 text-xs font-medium text-blue-600">
                  WEBP only · Maximum 5 MB
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                  {/* Image Preview */}
                  <Image
                    src={imagePreview}
                    alt="Product preview"
                    width={144}
                    height={144}
                    unoptimized
                    className="h-36 w-36 rounded-lg border border-gray-200 bg-white object-contain"
                  />

                  <div className="flex-1">
                    <p className="break-all text-sm font-semibold text-gray-800">
                      {imageFile?.name}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {imageFile
                        ? (imageFile.size / 1024).toFixed(2) +
                          " KB"
                        : ""}
                    </p>

                    <p className="mt-2 text-xs font-medium text-green-600">
                      WebP image selected successfully
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">

                      <button
                        type="button"
                        onClick={() =>
                          fileInputRef.current?.click()
                        }
                        className="flex items-center gap-2 rounded-lg border border-blue-600 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        <Upload size={15} />
                        Change Image
                      </button>

                      <button
                        type="button"
                        onClick={removeImage}
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <X size={15} />
                        Remove
                      </button>

                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="mt-7">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Product Description
            </label>

            <div className="relative">
              <FileText
                size={18}
                className="absolute left-3 top-3 text-gray-400"
              />

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                placeholder="Write product description..."
                className={`${inputClass} resize-none pl-10`}
              />
            </div>
          </div>

          {/* Rating */}
          <div className="mb-7 mt-8 border-t border-gray-100 pt-7">

            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-yellow-50 p-3 text-yellow-600">
                <Star size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-900">
                  Product Rating
                </h2>

                <p className="text-xs text-gray-500">
                  Set initial product rating details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* Rating Rate */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rating (0 - 5)
                </label>

                <input
                  type="number"
                  name="rate"
                  value={formData.rating.rate}
                  onChange={handleRatingChange}
                  min="0"
                  max="5"
                  step="0.1"
                  className={inputClass}
                />
              </div>

              {/* Rating Count */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rating Count
                </label>

                <input
                  type="number"
                  name="count"
                  value={formData.rating.count}
                  onChange={handleRatingChange}
                  min="0"
                  step="1"
                  className={inputClass}
                />
              </div>

            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-6 sm:flex-row">

            <Link
              href="/AdminDashboard/Product"
              className="rounded-lg border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                loading ||
                success ||
                groupsLoading ||
                groups.length === 0
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Creating Product...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Create Product
                </>
              )}
            </button>

          </div>
        </form>
      </div>

      {/* Success Modal */}
      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-xl">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle size={36} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Product Created Successfully!
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Your product has been added to the store.
            </p>

            <p className="mt-4 text-xs text-gray-400">
              Redirecting to products...
            </p>

          </div>
        </div>
      )}
    </div>
  );
}
