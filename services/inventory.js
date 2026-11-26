import "server-only";
import Product from "@/models/Product";
import InventoryTransaction from "@/models/InventoryTransaction";

// Atomically decrement stock for one variant. Returns the updated stock or null if insufficient.
export async function reserveStock(productId, variantId, qty) {
  const res = await Product.findOneAndUpdate(
    { _id: productId, variants: { $elemMatch: { _id: variantId, stock: { $gte: qty } } } },
    { $inc: { "variants.$.stock": -qty, totalStock: -qty, soldCount: qty } },
    { returnDocument: "after" }
  ).lean();
  if (!res) return null;
  return res.variants.find((v) => String(v._id) === String(variantId))?.stock ?? null;
}

// Atomically add stock back (cancellation, return, restock, positive adjustment).
export async function releaseStock(productId, variantId, qty, { sold = true } = {}) {
  const res = await Product.findOneAndUpdate(
    { _id: productId, "variants._id": variantId },
    { $inc: { "variants.$.stock": qty, totalStock: qty, ...(sold ? { soldCount: -qty } : {}) } },
    { returnDocument: "after" }
  ).lean();
  if (!res) return null;
  return res.variants.find((v) => String(v._id) === String(variantId))?.stock ?? null;
}

export async function logTransaction({ product, variantId, size, color, type, change, stockAfter, reason = "", order = null, by = null }) {
  return InventoryTransaction.create({ product, variantId, size, color, type, change, stockAfter, reason, order, by });
}
