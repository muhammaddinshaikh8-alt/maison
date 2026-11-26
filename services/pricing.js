import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import { getSettings } from "@/services/settings";

const MAX_LINE_QTY = 20;
const round = (n) => Math.round(n * 100) / 100;

// Validates a coupon against a subtotal. Never throws – returns { coupon, discount } or { error }.
export async function evaluateCoupon(rawCode, subtotal) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return { coupon: null, discount: 0 };
  await connectDB();
  const coupon = await Coupon.findOne({ code }).lean();
  if (!coupon || !coupon.isActive) return { error: "This coupon code is not valid." };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return { error: "This coupon has expired." };
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) return { error: "This coupon has reached its usage limit." };
  if (subtotal < (coupon.minOrderAmount || 0)) {
    return { error: `Minimum order of ${coupon.minOrderAmount} required for this coupon.` };
  }
  let discount = coupon.type === "percentage" ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.type === "percentage" && coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount);
  discount = round(Math.min(discount, subtotal));
  return { coupon, discount };
}

// The single source of truth for what a cart costs. Client-submitted prices/stock are never used:
// only variant ids + quantities come from the client; everything else is read from the database.
export async function quoteCart({ items = [], couponCode = "" }) {
  await connectDB();
  const settings = await getSettings();

  // Normalise + merge duplicate variants.
  const merged = new Map();
  for (const it of Array.isArray(items) ? items.slice(0, 50) : []) {
    if (!mongoose.isValidObjectId(it?.productId) || !mongoose.isValidObjectId(it?.variantId)) continue;
    const qty = Math.floor(Number(it.quantity));
    if (!Number.isFinite(qty) || qty < 1) continue;
    const key = String(it.variantId);
    const prev = merged.get(key);
    merged.set(key, { productId: String(it.productId), variantId: key, quantity: Math.min(MAX_LINE_QTY, (prev?.quantity || 0) + qty) });
  }

  const productIds = [...new Set([...merged.values()].map((m) => m.productId))];
  const products = await Product.find({ _id: { $in: productIds }, status: "published" }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [];
  const issues = [];
  for (const m of merged.values()) {
    const product = byId.get(m.productId);
    const variant = product?.variants.find((v) => String(v._id) === m.variantId);
    if (!product || !variant) {
      issues.push({ variantId: m.variantId, type: "removed", message: "An item in your bag is no longer available and was removed." });
      continue;
    }
    if (variant.stock <= 0) {
      issues.push({ variantId: m.variantId, type: "removed", message: `${product.name} (${variant.size}) is now sold out and was removed.` });
      continue;
    }
    let quantity = m.quantity;
    if (quantity > variant.stock) {
      quantity = variant.stock;
      issues.push({ variantId: m.variantId, type: "adjusted", message: `Only ${variant.stock} of ${product.name} (${variant.size}) available — quantity updated.` });
    }
    const unitPrice = product.salePrice != null && product.salePrice < product.price ? product.salePrice : product.price;
    lines.push({
      productId: String(product._id),
      variantId: m.variantId,
      name: product.name,
      slug: product.slug,
      sku: variant.sku || product.sku,
      image: product.images?.[0]?.url || "",
      size: variant.size,
      color: variant.color,
      unitPrice,
      compareAtPrice: unitPrice < product.price ? product.price : null,
      quantity,
      maxQuantity: Math.min(MAX_LINE_QTY, variant.stock),
      lineTotal: round(unitPrice * quantity),
    });
  }

  const subtotal = round(lines.reduce((s, l) => s + l.lineTotal, 0));
  const couponResult = lines.length ? await evaluateCoupon(couponCode, subtotal) : { coupon: null, discount: 0 };
  const discount = couponResult.discount || 0;
  const discounted = round(subtotal - discount);

  const { flatRate, freeThreshold } = settings.shipping;
  const shipping = lines.length === 0 ? 0 : freeThreshold > 0 && discounted >= freeThreshold ? 0 : flatRate;
  const tax = settings.tax.enabled ? round((discounted * settings.tax.rate) / 100) : 0;
  const total = round(discounted + shipping + tax);

  return {
    lines,
    issues,
    subtotal,
    discount,
    couponCode: couponResult.coupon?.code || "",
    couponError: couponResult.error || "",
    couponId: couponResult.coupon?._id ? String(couponResult.coupon._id) : null,
    couponUsageLimit: couponResult.coupon?.usageLimit ?? null,
    shipping,
    freeShippingRemaining: lines.length && freeThreshold > 0 && discounted < freeThreshold ? round(freeThreshold - discounted) : 0,
    tax,
    taxLabel: settings.tax.label,
    total,
    currency: settings.currency,
  };
}
