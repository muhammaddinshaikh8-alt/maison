import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Banner from "@/models/Banner";
import Review from "@/models/Review";
import { serialize, escapeRegex } from "@/lib/utils";

const CARD_FIELDS = "name slug price salePrice images category colors variants totalStock isNewArrival isBestSeller ratingAvg ratingCount";

// Trim a product down to what a listing card needs (avoids shipping SKUs/stock levels to the client).
export function toCard(p) {
  const sizes = [...new Set((p.variants || []).filter((v) => v.stock > 0).map((v) => v.size))];
  return {
    _id: String(p._id),
    name: p.name,
    slug: p.slug,
    price: p.price,
    salePrice: p.salePrice ?? null,
    images: (p.images || []).slice(0, 2),
    colors: p.colors || [],
    sizes,
    inStock: (p.totalStock ?? 0) > 0,
    isNewArrival: !!p.isNewArrival,
    isBestSeller: !!p.isBestSeller,
    ratingAvg: p.ratingAvg || 0,
    ratingCount: p.ratingCount || 0,
    categoryId: p.category ? String(p.category._id || p.category) : null,
  };
}

export async function getActiveCategories() {
  await connectDB();
  const cats = await Category.find({ status: "active" }).sort({ sortOrder: 1, name: 1 }).lean();
  return serialize(cats);
}

export async function getHomeData() {
  await connectDB();
  const published = { status: "published" };
  const [hero, promo, collections, testimonials, gallery, bestSellers, newArrivals, featured, categories] = await Promise.all([
    Banner.find({ type: "hero", isActive: true }).sort({ sortOrder: 1 }).lean(),
    Banner.find({ type: "promo", isActive: true }).sort({ sortOrder: 1 }).lean(),
    Banner.find({ type: "collection", isActive: true }).sort({ sortOrder: 1 }).lean(),
    Banner.find({ type: "testimonial", isActive: true }).sort({ sortOrder: 1 }).lean(),
    Banner.find({ type: "gallery", isActive: true }).sort({ sortOrder: 1 }).limit(6).lean(),
    Product.find({ ...published, isBestSeller: true }).select(CARD_FIELDS).sort({ soldCount: -1 }).limit(8).lean(),
    Product.find({ ...published, isNewArrival: true }).select(CARD_FIELDS).sort({ createdAt: -1 }).limit(8).lean(),
    Product.find({ ...published, isFeatured: true }).select(CARD_FIELDS).sort({ createdAt: -1 }).limit(6).lean(),
    Category.find({ status: "active", smartType: "none" }).sort({ sortOrder: 1, name: 1 }).lean(),
  ]);
  return serialize({
    hero,
    promo,
    collections,
    testimonials,
    gallery,
    bestSellers: bestSellers.map(toCard),
    newArrivals: newArrivals.map(toCard),
    featured: featured.map(toCard),
    categories,
  });
}

const SORTS = {
  newest: { createdAt: -1 },
  "price-asc": { effectivePrice: 1 },
  "price-desc": { effectivePrice: -1 },
  popular: { soldCount: -1, createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
};

// All filtering, sorting, searching and pagination happen in MongoDB.
export async function queryProducts(params = {}) {
  await connectDB();
  const {
    category, // slug
    q,
    minPrice,
    maxPrice,
    sizes = [],
    colors = [],
    availability, // "in-stock"
    sort = "newest",
    page = 1,
    limit = 12,
    flag, // "new" | "bestseller" | "featured" | "sale"
  } = params;

  const filter = { status: "published" };
  const and = [];

  if (category) {
    const cat = await Category.findOne({ slug: String(category), status: "active" }).lean();
    if (!cat) return { products: [], total: 0, page: 1, pages: 0, category: null };
    if (cat.smartType === "new") filter.isNewArrival = true;
    else if (cat.smartType === "bestseller") filter.isBestSeller = true;
    else filter.category = cat._id;
  }
  if (flag === "new") filter.isNewArrival = true;
  if (flag === "bestseller") filter.isBestSeller = true;
  if (flag === "featured") filter.isFeatured = true;
  if (flag === "sale") filter.salePrice = { $ne: null };

  if (q) {
    const rx = new RegExp(escapeRegex(String(q).slice(0, 80)), "i");
    and.push({ $or: [{ name: rx }, { description: rx }, { sku: rx }] });
  }

  const min = Number(minPrice);
  const max = Number(maxPrice);
  if (Number.isFinite(min) && min > 0) and.push({ effectivePrice: { $gte: min } });
  if (Number.isFinite(max) && max > 0) and.push({ effectivePrice: { $lte: max } });

  // Size + color must match the SAME variant, and that variant must be in stock.
  const variantMatch = {};
  if (sizes.length) variantMatch.size = { $in: sizes.map(String) };
  if (colors.length) variantMatch.color = { $in: colors.map(String) };
  if (Object.keys(variantMatch).length) {
    and.push({ variants: { $elemMatch: { ...variantMatch, stock: { $gt: 0 } } } });
  }
  if (availability === "in-stock") filter.totalStock = { $gt: 0 };

  if (and.length) filter.$and = and;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const lim = Math.min(48, Math.max(1, parseInt(limit) || 12));
  const sortObj = SORTS[sort] || SORTS.newest;

  const [docs, total] = await Promise.all([
    Product.find(filter)
      .select(CARD_FIELDS)
      .sort(sortObj)
      .skip((pageNum - 1) * lim)
      .limit(lim)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return serialize({
    products: docs.map(toCard),
    total,
    page: pageNum,
    pages: Math.ceil(total / lim),
  });
}

// Facets for the filter sidebar, computed from real published inventory.
export async function getFilterFacets() {
  await connectDB();
  const docs = await Product.find({ status: "published" }).select("effectivePrice colors variants.size variants.stock").lean();
  const sizes = new Set();
  const colors = new Map();
  let min = Infinity, max = 0;
  for (const p of docs) {
    min = Math.min(min, p.effectivePrice || 0);
    max = Math.max(max, p.effectivePrice || 0);
    for (const v of p.variants || []) if (v.stock > 0) sizes.add(v.size);
    for (const c of p.colors || []) if (!colors.has(c.name)) colors.set(c.name, c.hex);
  }
  return serialize({
    priceMin: Number.isFinite(min) ? Math.floor(min) : 0,
    priceMax: Math.ceil(max),
    sizes: [...sizes].sort((a, b) => parseFloat(a) - parseFloat(b) || String(a).localeCompare(b)),
    colors: [...colors].map(([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name)),
  });
}

export async function getProductBySlug(slug) {
  await connectDB();
  const product = await Product.findOne({ slug: String(slug), status: "published" }).populate("category", "name slug").lean();
  return product ? serialize(product) : null;
}

export async function getRelatedProducts(product, limit = 4) {
  await connectDB();
  const catId = product.category?._id || product.category;
  const docs = await Product.find({ status: "published", category: catId, _id: { $ne: product._id } })
    .select(CARD_FIELDS)
    .sort({ soldCount: -1 })
    .limit(limit)
    .lean();
  return serialize(docs.map(toCard));
}

export async function getProductsByIds(ids = []) {
  await connectDB();
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  if (!valid.length) return [];
  const docs = await Product.find({ _id: { $in: valid }, status: "published" }).select(CARD_FIELDS).lean();
  const order = new Map(valid.map((id, i) => [String(id), i]));
  docs.sort((a, b) => order.get(String(a._id)) - order.get(String(b._id)));
  return serialize(docs.map(toCard));
}

export async function getReviews(productId, limit = 20) {
  await connectDB();
  const reviews = await Review.find({ product: productId, isApproved: true }).sort({ createdAt: -1 }).limit(limit).lean();
  return serialize(reviews);
}
