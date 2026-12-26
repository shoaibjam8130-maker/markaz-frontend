
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { toast } from "react-hot-toast";

import {
  ArrowLeft,
  FolderPlus,
  Save,
  Loader2,
  Tag,
  AlignLeft,
} from "lucide-react";

export default function CreateCategory() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Extract useful error message from backend response
  const getErrorMessage = (error) => {
    const responseData =
      error?.responseData ||
      error?.response?.data ||
      error?.data;

    if (typeof responseData === "string") {
      return responseData;
    }

    if (responseData) {
      return (
        responseData.message ||
        responseData.error ||
        responseData.errors?.[0]?.message ||
        responseData.errors?.[0] ||
        "Backend rejected the category information."
      );
    }

    return error?.message || "Unable to create category.";
  };

  // Create category
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name) {
      toast.error("Please enter category name.");
      return;
    }

    if (name.length > 100) {
      toast.error("Category name cannot exceed 100 characters.");
      return;
    }

    if (description.length > 1000) {
      toast.error("Description cannot exceed 1000 characters.");
      return;
    }

    const payload = {
      name,
      description,
    };

    try {
      setLoading(true);

      console.log("Creating category...");
      console.log("Request URL:", "/categories/createCategory");
      console.log("Request Payload:", payload);

      const response = await apiRequest(
        "/categories/createCategory",
        {
          method: "POST",
          data: payload,
          includeAuth: true,
          successMessage: "Category created successfully!",
        }
      );

      console.log("Category Created Successfully:", response);

      setFormData({
        name: "",
        description: "",
      });

      router.push("/AdminDashboard/Category");
    } catch (error) {
      console.error("========== CREATE CATEGORY ERROR ==========");
      console.error("Message:", error?.message);
      console.error("Status:", error?.status);
      console.error("Backend Response:", error?.responseData);
      console.error("Full Error:", error);
      console.error("============================================");

      const errorMessage = getErrorMessage(error);

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        {/* Back Link */}
        <Link
          href="/AdminDashboard/Category"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Categories
        </Link>

        {/* Page Header */}
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <FolderPlus size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Create New Category
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Add a new category to your Markaz store.
              </p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* Card Header */}
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Category Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter the basic details of your category.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 p-6">

              {/* Category Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  <Tag size={16} />
                  Category Name
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  required
                  maxLength={100}
                  disabled={loading}
                  autoComplete="off"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Enter a unique category name.
                </p>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  <AlignLeft size={16} />
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Write category description..."
                  rows={5}
                  maxLength={1000}
                  disabled={loading}
                  className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />

                <p className="mt-2 text-right text-xs text-slate-400">
                  {formData.description.length}/1000 characters
                </p>
              </div>

            </div>

            {/* Footer Buttons */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-5 sm:flex-row">

              <Link
                href="/AdminDashboard/Category"
                aria-disabled={loading}
                className={`inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 ${
                  loading ? "pointer-events-none opacity-50" : ""
                }`}
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading || !formData.name.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Create Category
                  </>
                )}
              </button>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
