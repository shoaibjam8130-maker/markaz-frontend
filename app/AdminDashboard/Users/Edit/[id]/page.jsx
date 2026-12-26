"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { apiRequest } from "@/lib/api";

export default function EditAdminPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [fetching, setFetching] = useState(Boolean(id));
  const [fetchError, setFetchError] = useState(
    id ? "" : "Admin ID is missing from the URL."
  );
  const [updating, setUpdating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const loadAdmin = useCallback(async () => {
    if (!id) return;

    try {
      const response = await apiRequest(
        `/admins/${encodeURIComponent(id)}`,
        { method: "GET", includeAuth: true }
      );

      const admin =
        response?.admin ??
        response?.user ??
        response?.data?.admin ??
        response?.data?.user ??
        response?.data ??
        response?.result ??
        response;

      if (!admin?.username && !admin?.email) {
        throw new Error("Admin details were not found.");
      }

      setFormData({
        username: admin.username || "",
        email: admin.email || "",
        password: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Fetch admin failed:", error);
      setFetchError(
        error.message || "Unable to load admin information."
      );
    } finally {
      setFetching(false);
    }
  }, [id]);
  const fetchAdmin = useCallback(() => {
    loadAdmin();
  }, [loadAdmin]);

  useEffect(() => {
    const run = () => fetchAdmin();
    run();
  }, [fetchAdmin]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!id) {
      toast.error("Admin ID is missing.");
      return;
    }

    if (!formData.username.trim() || !formData.email.trim()) {
      toast.error("Username and email are required.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (formData.password && formData.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    const payload = {
      username: formData.username.trim(),
      email: formData.email.trim(),
    };

    if (formData.password) {
      payload.password = formData.password;
    }

    setUpdating(true);

    try {
      await apiRequest(
        `/admins/updateAdmin/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          includeAuth: true,
          data: payload,
        }
      );

      toast.success("Admin updated successfully!");

      router.replace("/AdminDashboard/Users");
    } catch (error) {
      console.error("Update admin failed:", error);
      toast.error(error.message || "Failed to update admin.");
    } finally {
      setUpdating(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const passwordClass =
    "w-full rounded-xl border border-slate-300 py-3 pl-10 pr-11 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/AdminDashboard/Users")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            aria-label="Back to users"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Edit Admin
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update admin account information.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Admin Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Username and email load automatically. Leave both
              password fields empty to keep the current password.
            </p>
          </div>

          {fetching ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-8">
              <LoaderCircle
                size={34}
                className="animate-spin text-blue-700"
              />
              <p className="text-sm text-slate-500">
                Loading admin information...
              </p>
            </div>
          ) : fetchError ? (
            <div className="p-8 text-center">
              <p className="mb-4 text-sm text-red-600">
                {fetchError}
              </p>

              {fetchError.toLowerCase().includes("token") ||
              fetchError.toLowerCase().includes("session") ||
              fetchError.toLowerCase().includes("log in") ? (
                <button
                  type="button"
                  onClick={() => router.push("/auth/login")}
                  className="mb-3 mr-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Log In Again
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => { setFetching(true); setFetchError(""); fetchAdmin(); }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={17} />
                Retry Loading
              </button>

              <p className="mt-4 text-xs text-slate-500">
                Request: GET /api/admins/{id}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Username
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="username"
                      name="username"
                      type="text"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Enter username"
                      autoComplete="username"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      autoComplete="email"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    New Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      className={passwordClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Confirm Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      className={passwordClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    router.push("/AdminDashboard/Users")
                  }
                  disabled={updating}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updating ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Update Admin
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}