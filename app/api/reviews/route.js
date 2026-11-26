import { z } from "zod";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { cleanText, cleanMultiline } from "@/lib/sanitize";
import { recomputeRating } from "@/services/reviews";

const schema = z.object({
  productId: z.string().refine((v) => mongoose.isValidObjectId(v), "Invalid product."),
  rating: z.coerce.number().int().min(1, "Please select a rating.").max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z.string().trim().min(10, "Please write at least 10 characters.").max(2000),
});

export const POST = handler(async (request) => {
  const user = await requireUser();
  const rl = rateLimit(`review:${user.id}`, { limit: 5, windowMs: 10 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many requests. Please try again later.", 429);

  const v = schema.parse(await readJson(request));
  await connectDB();
  const product = await Product.findOne({ _id: v.productId, status: "published" }).select("_id").lean();
  if (!product) throw new ApiError("Product not found.", 404);

  const purchased = await Order.exists({ user: user.id, status: "delivered", "items.product": product._id });
  try {
    await Review.create({
      product: product._id,
      user: user.id,
      userName: user.name,
      rating: v.rating,
      title: cleanText(v.title, 120),
      comment: cleanMultiline(v.comment, 2000),
      verifiedPurchase: !!purchased,
    });
  } catch (e) {
    if (e?.code === 11000) throw new ApiError("You have already reviewed this product.", 409);
    throw e;
  }
  await recomputeRating(v.productId);
  return ok({ message: "Thank you for your review." }, 201);
});
