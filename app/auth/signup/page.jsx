"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, ShieldCheck, UserRound } from "lucide-react";
import { apiRequest } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          className="input pr-12"
          value={value}
          onChange={onChange}
          minLength={8}
          required
        />
        <button
          type="button"
          onClick={() => setShow((value) => !value)}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
        >
          {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState("user");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    secretKey: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSignup(event) {
    event.preventDefault();
    if (loading) return;
    setMessage("");

    const username = form.username.trim();
    const email = form.email.trim().toLowerCase();
    if (username.length < 3) return setMessage("Username must be at least 3 characters.");
    if (!EMAIL_PATTERN.test(email)) return setMessage("Please enter a valid email address.");
    if (form.password.length < 8) return setMessage("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword) return setMessage("Passwords do not match.");

    setLoading(true);
    try {
      const response = await apiRequest(
        role === "admin" ? "/admins/signupAdmin" : "/users/signup",
        {
          method: "POST",
          includeAuth: false,
          data: {
            username,
            email,
            password: form.password,
            ...(role === "admin" ? { secretKey: form.secretKey } : {}),
          },
          suppressErrorToast: true,
        }
      );
      // The user endpoint returns { message, data } without success:true;
      // only an explicit success:false is a failure.
      if (response?.success === false) {
        setMessage(response.message || "Signup failed.");
        return;
      }
      setCreated(true);
    } catch (error) {
      setMessage(error?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={52} className="mx-auto text-emerald-600" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Account created</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Your {role === "admin" ? "admin" : "customer"} account is ready. Log in to continue.
          </p>
          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="btn-primary mt-6 w-full"
          >
            Go to login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSignup}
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
            Create your account
          </h1>
          <p className="mt-1 text-sm text-slate-500">Join Markaz in under a minute.</p>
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
            <label htmlFor="signup-username" className="mb-1.5 block text-sm font-medium text-slate-700">
              Username
            </label>
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              className="input"
              placeholder="At least 3 characters"
              value={form.username}
              onChange={update("username")}
              minLength={3}
              required
            />
          </div>
          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={update("email")}
              required
            />
          </div>
          <PasswordField
            id="signup-password"
            label="Password (minimum 8 characters)"
            value={form.password}
            onChange={update("password")}
            autoComplete="new-password"
          />
          <PasswordField
            id="signup-confirm-password"
            label="Confirm password"
            value={form.confirmPassword}
            onChange={update("confirmPassword")}
            autoComplete="new-password"
          />
          {role === "admin" ? (
            <div>
              <label htmlFor="signup-secret-key" className="mb-1.5 block text-sm font-medium text-slate-700">
                Secret Key
              </label>
              <input
                id="signup-secret-key"
                type="password"
                autoComplete="off"
                className="input"
                value={form.secretKey}
                onChange={update("secretKey")}
                required
              />
            </div>
          ) : null}
        </div>

        {message ? (
          <p role="alert" aria-live="polite" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {message}
          </p>
        ) : null}

        <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
          {loading ? "Creating account…" : "Create account"}
        </button>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-semibold text-emerald-700 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
