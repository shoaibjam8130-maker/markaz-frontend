"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function ResetPasswordPage() {
  const [form, setForm] = useState({
    email: "",
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setMessage("");
    setSuccess(false);
    if (form.newPassword.length < 8) {
      return setMessage("New password must be at least 8 characters.");
    }
    if (form.newPassword !== form.confirmPassword) {
      return setMessage("New passwords do not match.");
    }
    if (form.newPassword === form.oldPassword) {
      return setMessage("New password must be different from your current password.");
    }

    setLoading(true);
    try {
      // Backend route is PUT /api/users/resetPassword and it requires the
      // current password plus confirmation (the old page posted to a
      // route that does not exist, without those fields).
      const response = await apiRequest("/users/resetPassword", {
        method: "PUT",
        includeAuth: false,
        data: {
          email: form.email.trim().toLowerCase(),
          oldPassword: form.oldPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        },
        suppressErrorToast: true,
      });
      if (response?.success === false) {
        setMessage(response.message || "Password reset failed.");
        return;
      }
      setSuccess(true);
      setMessage(response?.message || "Password changed successfully.");
      setForm({ email: "", oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setMessage(error?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    ["reset-email", "Email address", "email", "email", "email", "you@example.com"],
    ["reset-old-password", "Current password", "oldPassword", "password", "current-password", "Enter your current password"],
    ["reset-new-password", "New password (minimum 8 characters)", "newPassword", "password", "new-password", "Choose a new password"],
    ["reset-confirm-password", "Confirm new password", "confirmPassword", "password", "new-password", "Repeat the new password"],
  ];

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <KeyRound size={24} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            Change password
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Enter your email, current password and a new password.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {fields.map(([id, label, field, type, autoComplete, placeholder]) => (
            <div key={id}>
              <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
              </label>
              <input
                id={id}
                type={type}
                autoComplete={autoComplete}
                className="input"
                placeholder={placeholder}
                value={form[field]}
                onChange={update(field)}
                minLength={field === "newPassword" || field === "confirmPassword" ? 8 : undefined}
                required
              />
            </div>
          ))}
        </div>

        {message ? (
          <p
            role={success ? "status" : "alert"}
            aria-live="polite"
            className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm ${
              success ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
            }`}
          >
            {success ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> : null}
            {message}
          </p>
        ) : null}

        <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
          {loading ? "Updating…" : "Change password"}
        </button>

        <p className="mt-5 text-center text-sm text-slate-600">
          Remember your password?{" "}
          <Link href="/auth/login" className="font-semibold text-emerald-700 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
