import { z } from "zod";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Wishlist from "@/models/Wishlist";
import Product from "@/models/Product";
import { handler, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";

const oid = z.string().refine((v) => mongoose.isValidObjectId(v), "Invalid product.");
const single = z.object({ productId: oid });
const merge = z.object({ merge: z.array(z.string()).max(100) });

export const GET = handler(async () => {
  const user = await requireUser();
  await connectDB();
  const wl = await Wishlist.findOne({ user: user.id }).lean();
  return ok({ ids: (wl?.products || []).map(String) });
});

export const POST = handler(async (request) => {
  const user = await requireUser();
  const { productId } = single.parse(await readJson(request));
  await connectDB();
  const exists = await Product.exists({ _id: productId, status: "published" });
  if (exists) await Wishlist.updateOne({ user: user.id }, { $addToSet: { products: productId } }, { upsert: true });
  return ok({});
});

export const DELETE = handler(async (request) => {
  const user = await requireUser();
  const { productId } = single.parse(await readJson(request));
  await connectDB();
  await Wishlist.updateOne({ user: user.id }, { $pull: { products: productId } });
  return ok({});
});

// Merge a guest wishlist into the signed-in user's wishlist and return the union.
export const PUT = handler(async (request) => {
  const user = await requireUser();
  const { merge: ids } = merge.parse(await readJson(request));
  await connectDB();
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  if (valid.length) {
    const existing = await Product.find({ _id: { $in: valid }, status: "published" }).select("_id").lean();
    if (existing.length) await Wishlist.updateOne({ user: user.id }, { $addToSet: { products: { $each: existing.map((p) => p._id) } } }, { upsert: true });
  }
  const wl = await Wishlist.findOne({ user: user.id }).lean();
  return ok({ ids: (wl?.products || []).map(String) });
});
