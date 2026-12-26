
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function CreateAdminPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (!showSuccessModal) return;

    const timer = setTimeout(() => {
      router.replace("/AdminDashboard/Users");
    }, 1500);

    return () => clearTimeout(timer);
  }, [showSuccessModal, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.role
    ) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest("/admins/signupAdmin", {
        method: "POST",
        data: {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
        },
        suppressErrorToast: true,
        suppressErrorLog: true,
      });

      const data = result?.data ?? result;

      if (
        result?.success === false ||
        data?.success === false
      ) {
        throw new Error(
          data?.message || "Unable to create admin."
        );
      }

      // Show success modal after the API succeeds.
      setShowSuccessModal(true);

      setFormData({
        username: "",
        email: "",
        password: "",
        role: "",
      });
    } catch (error) {
      console.error("Create admin error:", error);

      let errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to create admin.";

      if (
        errorMessage.includes("Unexpected token '<'") ||
        errorMessage.includes("is not valid JSON")
      ) {
        errorMessage =
          "Server returned HTML instead of JSON. Check your backend API URL and signup route.";
      }

      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      {/* Success Modal */}
      {showSuccessModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle
                size={40}
                className="text-green-600"
              />
            </div>

            <h2
              id="success-title"
              className="text-xl font-bold text-gray-900"
            >
              Success!
            </h2>

            <p className="mt-3 font-medium text-green-700">
              Admin has created successfully
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Redirecting to Users page...
            </p>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div>
        <button
          type="button"
          onClick={() => router.push("/AdminDashboard/Users")}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-900"
        >
          <ArrowLeft size={18} />
          Back to Users
        </button>

        <h1 className="text-3xl font-bold text-gray-900">
          Create Admin
        </h1>

        <p className="mt-2 text-gray-600">
          Create a new account for your Markaz dashboard.
        </p>
      </div>

      {/* Form Card */}
      <div className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-900">
            <UserPlus size={24} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Account Information
            </h2>
            <p className="text-sm text-gray-500">
              Enter the details for the new account.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {message && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              required
              disabled={loading || showSuccessModal}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading || showSuccessModal}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter a strong password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              disabled={loading || showSuccessModal}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use at least 8 characters.
            </p>
          </div>

          {/* Role */}
          <div>
            <label
              htmlFor="role"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Role
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={loading || showSuccessModal}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">Select Role</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={() => router.push("/AdminDashboard/Users")}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || showSuccessModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus size={18} />
              {loading ? "Creating..." : "Create Admin"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
