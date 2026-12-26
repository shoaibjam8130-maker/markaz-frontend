"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    try {
      // Shoppers and admins have separate backend endpoints; previously
      // only the admin endpoint was wired, so customers could never log
      // in to check out.
      const result = await apiRequest(
        role === "admin" ? "/admins/LogInAdmin" : "/users/login",
        {
          method: "POST",
          includeAuth: false,
          data: { email: email.trim().toLowerCase(), password },
          suppressErrorToast: true,
        }
      );
      if (result?.success === false) {
        setMessage(result.message || "Login failed.");
        return;
      }
      const token =
        result?.token ||
        result?.accessToken ||
        result?.data?.token ||
        result?.data?.accessToken;
      if (!token) {
        setMessage(result?.message || "Authentication token not received.");
        return;
      }
      localStorage.setItem("authToken", token);
      localStorage.setItem("loginAs", role);
      window.dispatchEvent(new Event("auth-changed"));
      toast.success("Welcome back to Markaz");
      const destination =
        next && next.startsWith("/") && !next.startsWith("//")
          ? next
          : role === "admin"
            ? "/AdminDashboard"
            : "/";
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setMessage(error?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            {role === "admin" ? (
              <ShieldCheck size={24} aria-hidden="true" />
            ) : (
              <UserRound size={24} aria-hidden="true" />
            )}
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {role === "admin" ? "Admin login" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to {role === "admin" ? "manage your store" : "shop and check out faster"}.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-full bg-slate-100 p-1" role="group" aria-label="Account type">
          {[
            ["user", "Customer"],
            ["admin", "Admin"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={role === value}
              onClick={() => {
                setRole(value);
                setMessage("");
              }}
              className={`min-h-10 rounded-full text-sm font-semibold transition ${
                role === value ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="input pr-12"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {message ? (
          <p role="alert" aria-live="polite" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {message}
          </p>
        ) : null}

        <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
          {loading ? "Signing in…" : "Login"}
        </button>

        <div className="mt-5 flex items-center justify-between text-sm">
          <Link href="/auth/resetPassword" className="font-medium text-emerald-700 hover:underline">
            Forgot password?
          </Link>
          <Link href="/auth/signup" className="font-medium text-emerald-700 hover:underline">
            Create account
          </Link>
        </div>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-[70vh]" aria-label="Loading login" />}>
      <LoginForm />
    </Suspense>
  );
}
