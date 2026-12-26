"use client";

import axios from "axios";
import { toast } from "react-hot-toast";

/**
 * Central API configuration for the Markaz frontend.
 * Backend (backend/index.js) listens on PORT 8080 by default and mounts
 * every route under /api, so the fallback must match that.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8080/api"
)
  .trim()
  .replace(/\/+$/, "");

export const AUTH_TOKEN_KEY = "authToken";

/** Resolve a product/asset image value to a usable URL (or ""). */
export function resolveAssetUrl(image) {
  if (!image) return "";
  let value = image;
  if (typeof value === "object") {
    value = value.url || value.secure_url || "";
  }
  if (typeof value !== "string") return "";
  value = value.trim();
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  const origin = API_BASE_URL.replace(/\/api$/i, "");
  return `${origin}/${value.replace(/^\/+/, "")}`;
}

function buildApiUrl(endpoint) {
  const path = String(endpoint || "").trim();
  if (/^https?:\/\//i.test(path)) return path;
  let clean = path.replace(/^\/+/, "");
  if (API_BASE_URL.endsWith("/api")) {
    if (clean === "api") clean = "";
    else if (clean.startsWith("api/")) clean = clean.slice(4);
  }
  return clean ? `${API_BASE_URL}/${clean}` : API_BASE_URL;
}

/**
 * Endpoints that must work for guests. Explicit `includeAuth` in a call
 * always wins over this list (e.g. the admin product list passes
 * includeAuth: true even though GET /products itself is public).
 */
function isPublicEndpoint(endpoint, method) {
  const path = String(endpoint || "")
    .split("?")[0]
    .replace(/\/+$/, "")
    .toLowerCase();
  if (method === "GET") {
    return (
      path === "/products" ||
      path.startsWith("/products?") ||
      path === "/categories" ||
      path.startsWith("/categories/") ||
      path === "/groups" ||
      path.startsWith("/groups/")
    );
  }
  return [
    "/users/login",
    "/users/signup",
    "/users/resetpassword",
    "/admins/loginadmin",
    "/admins/signupadmin",
  ].includes(path);
}

function readableError(error, url) {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim() && !data.trim().startsWith("<")) {
    return data.trim();
  }
  if (data && typeof data === "object") {
    const message = data.message || data.error || data.msg;
    if (typeof message === "string" && message.trim()) return message;
    if (Array.isArray(data.errors) && data.errors.length) {
      return data.errors
        .map((item) => (typeof item === "string" ? item : item?.message || ""))
        .filter(Boolean)
        .join(", ");
    }
  }
  if (error?.code === "ECONNABORTED") return "Request timed out. Please try again.";
  if (error?.code === "ERR_NETWORK") {
    return `Cannot connect to the server. Please make sure the backend is running (${url}).`;
  }
  const status = error?.response?.status;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You do not have permission to do that.";
  if (status === 404) return "The requested item was not found.";
  if (status >= 500) return "Server error. Please try again shortly.";
  if (status) return `Request failed with status ${status}.`;
  return error?.message || "Something went wrong. Please try again.";
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem("loginAs");
  window.dispatchEvent(new Event("auth-changed"));
}

/**
 * apiRequest(endpoint, options)
 * - method defaults to GET when no data/body is given, otherwise POST.
 *   (Previously it always defaulted to POST, turning plain fetches in
 *   e.g. Admin Users/Edit into POST requests.)
 * - public endpoints never require a token; protected ones attach the
 *   stored token and fail with a clear message when it is missing.
 * - a JSON string body is parsed back to an object so callers that
 *   JSON.stringify their payload still send proper JSON.
 */
export async function apiRequest(endpoint, options = {}) {
  let config = options;
  if (endpoint && typeof endpoint === "object") {
    config = endpoint;
    endpoint = config.url || config.endpoint || "";
  }
  const {
    data = null,
    body = null,
    headers = {},
    includeAuth = undefined,
    formData = false,
    successMessage = null,
    timeout = 30000,
    params = null,
    onUploadProgress = null,
    suppressErrorToast = false,
  } = config;

  let requestData = data !== null && data !== undefined ? data : body;
  if (typeof requestData === "string" && requestData.trim()) {
    try {
      requestData = JSON.parse(requestData);
    } catch {
      /* keep the raw string body */
    }
  }

  const method = String(
    config.method || (requestData !== null && requestData !== undefined ? "POST" : "GET")
  ).toUpperCase();

  if (typeof endpoint !== "string" || !endpoint.trim()) {
    throw new Error("A valid API endpoint is required.");
  }
  const url = buildApiUrl(endpoint);
  const shouldIncludeAuth =
    includeAuth !== undefined && includeAuth !== null
      ? Boolean(includeAuth)
      : !isPublicEndpoint(endpoint, method);

  const isFormData =
    formData ||
    (typeof FormData !== "undefined" && requestData instanceof FormData);
  const requestHeaders = { ...headers };
  const hasHeader = (name) =>
    Object.keys(requestHeaders).some((key) => key.toLowerCase() === name);
  if (isFormData) {
    Object.keys(requestHeaders).forEach((key) => {
      if (key.toLowerCase() === "content-type") delete requestHeaders[key];
    });
  } else if (
    requestData !== null &&
    requestData !== undefined &&
    !hasHeader("content-type")
  ) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (shouldIncludeAuth && !hasHeader("authorization")) {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem(AUTH_TOKEN_KEY)
        : null;
    if (!token) {
      const error = new Error("Please log in to continue.");
      error.status = 401;
      error.isAuthSessionError = true;
      if (typeof window !== "undefined" && !suppressErrorToast) {
        toast.error(error.message);
      }
      throw error;
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await axios({
      url,
      method,
      headers: requestHeaders,
      timeout,
      params: params || undefined,
      onUploadProgress:
        typeof onUploadProgress === "function" ? onUploadProgress : undefined,
      data: ["GET", "HEAD"].includes(method) ? undefined : requestData,
    });
    if (successMessage && typeof window !== "undefined") {
      toast.success(successMessage);
    }
    return response.data;
  } catch (error) {
    const message = readableError(error, url);
    if (typeof window !== "undefined" && !suppressErrorToast) {
      toast.error(message);
    }
    const enriched = new Error(message);
    enriched.status = error?.response?.status;
    enriched.responseData = error?.response?.data;
    enriched.isAuthSessionError = enriched.status === 401;
    throw enriched;
  }
}

/** Normalise the several product-list response shapes the backend uses. */
export function extractProducts(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

/**
 * Shared, cached GET /products. The home page renders several
 * collections; they all share this single request instead of firing
 * one request (and one error state) per section. Pass force to retry.
 */
let productsPromise = null;
export function fetchAllProducts({ force = false } = {}) {
  if (force) productsPromise = null;
  if (!productsPromise) {
    productsPromise = apiRequest("/products", {
      method: "GET",
      includeAuth: false,
      suppressErrorToast: true,
    })
      .then(extractProducts)
      .catch((error) => {
        productsPromise = null;
        throw error;
      });
  }
  return productsPromise;
}

export default apiRequest;
