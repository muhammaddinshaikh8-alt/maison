import { z } from "zod";
import mongoose from "mongoose";
import Product from "@/models/Product";
import InventoryTransaction from "@/models/InventoryTransaction";
import { adminRoute } from "@/lib/admin-api";
import { ok, readJson, ApiError } from "@/lib/api";
import { releaseStock, reserveStock, logTransaction } from "@/services/inventory";
import { cleanText } from "@/lib/sanitize";
import { serialize } from "@/lib/utils";

// GET → stock overview (variants flagged low / out) + recent history
export const GET = adminRoute(async (request) => {
  const sp = request.nextUrl.searchParams;
  const products = await Product.find().select("name sku images variants lowStockThreshold totalStock status").sort({ name: 1 }).lean();
  const rows = [];
  for (const p of products) for (const v of p.variants) {
    const level = v.stock === 0 ? "out" : v.stock <= p.lowStockThreshold ? "low" : "ok";
    rows.push({ productId: String(p._id), name: p.name, sku: v.sku || p.sku, image: p.images?.[0]?.url || "", variantId: String(v._id), size: v.size, color: v.color, stock: v.stock, level, threshold: p.lowStockThreshold });
  }
  const filter = {};
  if (sp.get("product") && mongoose.isValidObjectId(sp.get("product"))) filter.product = sp.get("product");
  const history = await InventoryTransaction.find(filter).populate("product", "name").populate("by", "name").sort({ createdAt: -1 }).limit(100).lean();
  return ok({ rows, history: serialize(history) });
});

const schema = z.object({
  productId: z.string().refine(mongoose.isValidObjectId),
  variantId: z.string().refine(mongoose.isValidObjectId),
  change: z.coerce.number().int().refine((n) => n !== 0, "Enter a non-zero quantity").refine((n) => Math.abs(n) <= 100000),
  type: z.enum(["restock", "adjustment"]).default("adjustment"),
  reason: z.string().trim().max(300).optional().default(""),
});

// POST → atomic stock adjustment with audit log
export const POST = adminRoute(async (request, _c, admin) => {
  const v = schema.parse(await readJson(request));
  const p = await Product.findById(v.productId).select("variants").lean();
  const variant = p?.variants.find((x) => String(x._id) === v.variantId);
  if (!variant) throw new ApiError("Variant not found.", 404);
  const after = v.change > 0 ? await releaseStock(v.productId, v.variantId, v.change, { sold: false }) : await reserveStock(v.productId, v.variantId, -v.change).then(async (s) => {
    if (s != null) await Product.updateOne({ _id: v.productId }, { $inc: { soldCount: v.change * -1 } }); // adjustments are not sales
    return s;
  });
  if (after == null) throw new ApiError("Cannot reduce stock below zero.", 409);
  await logTransaction({ product: v.productId, variantId: v.variantId, size: variant.size, color: variant.color, type: v.type, change: v.change, stockAfter: after, reason: cleanText(v.reason, 300), by: admin.id });
  return ok({ stock: after });
});
