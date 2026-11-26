import Product from "@/models/Product";
import { adminRoute } from "@/lib/admin-api";
import { ok, readJson } from "@/lib/api";
import { productSchema } from "@/lib/admin-schemas";
import { createProduct } from "@/services/admin-products";
import { escapeRegex, serialize } from "@/lib/utils";

export const GET = adminRoute(async (request) => {
  const sp = request.nextUrl.searchParams;
  const q = String(sp.get("q") || "").slice(0, 80);
  const filter = {};
  if (q) { const rx = new RegExp(escapeRegex(q), "i"); filter.$or = [{ name: rx }, { sku: rx }]; }
  if (sp.get("status") === "published" || sp.get("status") === "draft") filter.status = sp.get("status");
  if (sp.get("category")) filter.category = String(sp.get("category"));
  if (sp.get("stock") === "low") filter.$expr = { $and: [{ $gt: ["$totalStock", 0] }, { $lte: ["$totalStock", "$lowStockThreshold"] }] };
  if (sp.get("stock") === "out") filter.totalStock = 0;
  const page = Math.max(1, parseInt(sp.get("page")) || 1), limit = 20;
  const [items, total] = await Promise.all([
    Product.find(filter).populate("category", "name").select("name slug sku price salePrice images category status totalStock lowStockThreshold isFeatured isNewArrival isBestSeller soldCount").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return ok({ items: serialize(items), total, page, pages: Math.ceil(total / limit) });
});

export const POST = adminRoute(async (request, _ctx, admin) => {
  const v = productSchema.parse(await readJson(request));
  const doc = await createProduct(v, admin.id);
  return ok({ product: serialize(doc.toObject()) }, 201);
});
