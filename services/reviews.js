import "server-only";
import Review from "@/models/Review";
import Product from "@/models/Product";

export async function recomputeRating(productId) {
  const ratings = await Review.find({ product: productId, isApproved: true }).select("rating").lean();
  const count = ratings.length;
  const avg = count ? Math.round((ratings.reduce((n, r) => n + r.rating, 0) / count) * 10) / 10 : 0;
  await Product.updateOne({ _id: productId }, { ratingAvg: avg, ratingCount: count });
}
