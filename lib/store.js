"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Small localStorage helpers shared by cart, favorites and orders.
 * Everything is normalised on read so stale/corrupt entries from older
 * versions can never break totals or rendering.
 */

export const CART_KEY = "markazCart";
export const FAVORITES_KEY = "markazFavorites";
export const ORDERS_KEY = "markazOrders";
export const MAX_QUANTITY = 99;

export function formatPKR(value) {
  const amount = Number(value);
  return `PKR ${Number.isFinite(amount) ? amount.toLocaleString("en-PK") : "0"}`;
}

export function productId(product) {
  const id = product?._id ?? product?.id ?? product?.productId;
  return id === undefined || id === null || id === "" ? "" : String(id);
}

export function productTitle(product) {
  return product?.title || product?.name || "Untitled product";
}

export function productImageValue(product) {
  const image = product?.image;
  if (typeof image === "string") return image;
  if (image && typeof image === "object") return image.url || image.secure_url || "";
  const first = Array.isArray(product?.images) ? product.images[0] : null;
  if (typeof first === "string") return first;
  if (first && typeof first === "object") return first.url || first.secure_url || "";
  return "";
}

export function productRating(product) {
  const rating = product?.rating;
  const rate =
    rating && typeof rating === "object" ? Number(rating.rate) : Number(rating);
  return Number.isFinite(rate) && rate > 0 ? Math.min(rate, 5) : 0;
}

export function categoryName(product) {
  const category = product?.category;
  if (typeof category === "string") return category.trim();
  if (category && typeof category === "object") {
    return String(category.name || category.title || "").trim();
  }
  return "";
}

export function groupName(product) {
  const group = product?.group;
  if (typeof group === "string") return group.trim();
  if (group && typeof group === "object") {
    return String(group.name || group.title || "").trim();
  }
  return "";
}

function readList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function clampQuantity(value) {
  const quantity = Math.floor(Number(value));
  if (!Number.isFinite(quantity) || quantity < 1) return 1;
  return Math.min(quantity, MAX_QUANTITY);
}

/** Valid, de-duplicated cart items: real id, price >= 0, integer qty. */
export function normalizeCart(items) {
  const byId = new Map();
  for (const item of Array.isArray(items) ? items : []) {
    const id = productId(item);
    const price = Number(item?.price);
    if (!id || !Number.isFinite(price) || price < 0) continue;
    const existing = byId.get(id);
    const quantity = clampQuantity(
      (existing?.quantity || 0) + clampQuantity(item.quantity ?? 1)
    );
    byId.set(id, {
      _id: id,
      title: productTitle(item),
      price,
      image: productImageValue(item),
      category: categoryName(item),
      quantity,
    });
  }
  return [...byId.values()];
}

export function readCart() {
  return normalizeCart(readList(CART_KEY));
}

export function writeCart(items) {
  const cart = normalizeCart(items);
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("cartUpdated"));
  return cart;
}

export function addToCart(product, quantity = 1) {
  const id = productId(product);
  if (!id) return readCart();
  const cart = readCart();
  const existing = cart.find((item) => item._id === id);
  if (existing) {
    existing.quantity = clampQuantity(existing.quantity + clampQuantity(quantity));
  } else {
    cart.push({
      _id: id,
      title: productTitle(product),
      price: Math.max(0, Number(product.price) || 0),
      image: productImageValue(product),
      category: categoryName(product),
      quantity: clampQuantity(quantity),
    });
  }
  return writeCart(cart);
}

export function cartCount() {
  return readCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function normalizeFavorites(items) {
  const byId = new Map();
  for (const item of Array.isArray(items) ? items : []) {
    const id = productId(item);
    const price = Number(item?.price);
    if (!id || !Number.isFinite(price) || price < 0) continue;
    byId.set(id, {
      _id: id,
      title: productTitle(item),
      price,
      image: productImageValue(item),
      category: categoryName(item),
      rating: item.rating ?? 0,
    });
  }
  return [...byId.values()];
}

export function readFavorites() {
  return normalizeFavorites(readList(FAVORITES_KEY));
}

export function writeFavorites(items) {
  const favorites = normalizeFavorites(items);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  window.dispatchEvent(new Event("favoritesUpdated"));
  return favorites;
}

export function isFavorite(id) {
  return readFavorites().some((item) => item._id === String(id));
}

/** Toggle a product in favorites; returns true when it is now saved. */
export function toggleFavorite(product) {
  const id = productId(product);
  if (!id) return false;
  const favorites = readFavorites();
  if (favorites.some((item) => item._id === id)) {
    writeFavorites(favorites.filter((item) => item._id !== id));
    return false;
  }
  writeFavorites([...favorites, product]);
  return true;
}

export function readOrders() {
  return readList(ORDERS_KEY).filter(
    (order) => order && typeof order === "object"
  );
}

export function saveOrder(order) {
  const orders = readOrders();
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
}

/* ---- React bindings (useSyncExternalStore: the correct way to read
 * localStorage without hydration mismatches or setState-in-effect) ---- */

function subscribeTo(events) {
  return (onChange) => {
    events.forEach((event) => window.addEventListener(event, onChange));
    return () =>
      events.forEach((event) => window.removeEventListener(event, onChange));
  };
}

function useStoredList(key, events, normalize) {
  const snapshot = useSyncExternalStore(
    subscribeTo(events),
    () => localStorage.getItem(key),
    () => null
  );
  const items = useMemo(() => {
    if (snapshot === null) return [];
    try {
      return normalize(JSON.parse(snapshot || "[]"));
    } catch {
      return [];
    }
  }, [snapshot, normalize]);
  return { items, loaded: snapshot !== null };
}

export function useCart() {
  return useStoredList(CART_KEY, ["cartUpdated", "storage"], normalizeCart);
}

export function useFavorites() {
  return useStoredList(
    FAVORITES_KEY,
    ["favoritesUpdated", "storage"],
    normalizeFavorites
  );
}

export function useOrders() {
  return useStoredList(ORDERS_KEY, ["storage"], (items) =>
    (Array.isArray(items) ? items : []).filter(
      (order) => order && typeof order === "object"
    )
  );
}

/** Navbar badges + account state, kept in sync across tabs/actions. */
export function useAccountSummary() {
  const snapshot = useSyncExternalStore(
    subscribeTo(["cartUpdated", "favoritesUpdated", "auth-changed", "storage"]),
    () =>
      JSON.stringify([
        localStorage.getItem(CART_KEY),
        localStorage.getItem(FAVORITES_KEY),
        localStorage.getItem("authToken"),
        localStorage.getItem("loginAs"),
      ]),
    () => null
  );
  return useMemo(() => {
    if (snapshot === null) {
      return { cart: 0, favorites: 0, loggedIn: false, isAdmin: false };
    }
    const [cartRaw, favoritesRaw, token, loginAs] = JSON.parse(snapshot);
    const parse = (raw) => {
      try {
        return JSON.parse(raw || "[]");
      } catch {
        return [];
      }
    };
    return {
      cart: normalizeCart(parse(cartRaw)).reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
      favorites: normalizeFavorites(parse(favoritesRaw)).length,
      loggedIn: Boolean(token),
      isAdmin: Boolean(token) && loginAs === "admin",
    };
  }, [snapshot]);
}
