import "server-only";
import mongoose from "mongoose";
import Product from "@/models/Product";
import Category from "@/models/Category";
import InventoryTransaction from "@/models/InventoryTransaction";
import { ApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { cleanText, cleanMultiline } from "@/lib/sanitize";

async function uniqueSlug(base, excludeId) {
  const root = slugify(base) || "product";
  let slug = root, n = 1;
  while (await Product.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) })) slug = `${root}-${++n}`;
  return slug;
}

function normalise(v) {
  if (v.salePrice != null && v.salePrice >= v.price) throw new ApiError("Sale price must be lower than the regular price.", 422);
  if (!mongoose.isValidObjectId(v.category)) throw new ApiError("Invalid category.", 422);
  const colorNames = new Set(v.colors.map((c) => c.name));
  const seen = new Set();
  for (const x of v.variants) {
    if (v.colors.length && !colorNames.has(x.color)) throw new ApiError(`Variant color "${x.color}" is not in the product's color list.`, 422);
    const k = `${x.size}|${x.color}`;
    if (seen.has(k)) throw new ApiError(`Duplicate variant: size ${x.size} / ${x.color}.`, 422);
    seen.add(k);
  }
  return {
    name: cleanText(v.name, 160),
    sku: cleanText(v.sku, 60).toUpperCase(),
    description: cleanMultiline(v.description, 5000),
    price: v.price,
    salePrice: v.salePrice ?? null,
    category: v.category,
    images: v.images.map((i) => ({ url: i.url, publicId: i.publicId, alt: cleanText(i.alt, 200) })),
    colors: v.colors.map((c) => ({ name: cleanText(c.name, 40), hex: c.hex })),
    specifications: v.specifications.map((s) => ({ label: cleanText(s.label, 60), value: cleanText(s.value, 200) })),
    isFeatured: v.isFeatured, isNewArrival: v.isNewArrival, isBestSeller: v.isBestSeller,
    status: v.status, lowStockThreshold: v.lowStockThreshold,
  };
}

export async function createProduct(v, adminId) {
  if (!(await Category.exists({ _id: v.category }))) throw new ApiError("Category not found.", 422);
  const base = normalise(v);
  const doc = new Product({
    ...base,
    slug: await uniqueSlug(v.name),
    variants: v.variants.map((x) => ({ size: cleanText(x.size, 10), color: cleanText(x.color, 40), sku: cleanText(x.sku, 80), stock: x.stock })),
  });
  await doc.save();
  await InventoryTransaction.insertMany(
    doc.variants.filter((x) => x.stock > 0).map((x) => ({ product: doc._id, variantId: x._id, size: x.size, color: x.color, type: "initial", change: x.stock, stockAfter: x.stock, reason: "Product created", by: adminId }))
  );
  return doc;
}

export async function updateProduct(id, v, adminId) {
  const doc = await Product.findById(id);
  if (!doc) throw new ApiError("Product not found.", 404);
  if (!(await Category.exists({ _id: v.category }))) throw new ApiError("Category not found.", 422);
  const base = normalise(v);
  const before = new Map(doc.variants.map((x) => [String(x._id), x.stock]));
  const txs = [];

  doc.set(base);
  if (cleanText(v.name, 160) !== doc.name || !doc.slug) doc.slug = await uniqueSlug(v.name, doc._id);

  // Preserve variant ids so order history + carts stay valid; match by id, falling back to size+color.
  const existing = new Map(doc.variants.map((x) => [String(x._id), x]));
  const bySig = new Map(doc.variants.map((x) => [`${x.size}|${x.color}`, x]));
  const next = [];
  for (const x of v.variants) {
    const match = (x._id && existing.get(x._id)) || bySig.get(`${x.size}|${x.color}`);
    const entry = { size: cleanText(x.size, 10), color: cleanText(x.color, 40), sku: cleanText(x.sku, 80), stock: x.stock };
    if (match) entry._id = match._id;
    next.push(entry);
  }
  doc.variants = next;
  await doc.save();

  for (const x of doc.variants) {
    const prev = before.get(String(x._id)) ?? 0;
    if (x.stock !== prev) txs.push({ product: doc._id, variantId: x._id, size: x.size, color: x.color, type: before.has(String(x._id)) ? "adjustment" : "initial", change: x.stock - prev, stockAfter: x.stock, reason: "Edited in product form", by: adminId });
  }
  if (txs.length) await InventoryTransaction.insertMany(txs);
  return doc;
}
