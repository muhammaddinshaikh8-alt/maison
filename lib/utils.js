import clsx from "clsx";

export const cn = (...args) => clsx(...args);

export function slugify(text = "") {
  return String(text)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatPrice(amount = 0, symbol = "PKR") {
  const n = Number(amount) || 0;
  return `${symbol} ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function discountPercent(price, salePrice) {
  if (salePrice == null || salePrice >= price || !price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function formatDate(date, opts = {}) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", ...opts });
}

// Mongoose docs / lean objects → plain JSON safe for client components.
export function serialize(data) {
  return JSON.parse(JSON.stringify(data));
}

export function generateOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ME-${ymd}-${rand}`;
}

export function escapeRegex(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
