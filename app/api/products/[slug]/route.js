import { handler, ok, fail } from "@/lib/api";
import { getProductBySlug } from "@/services/catalog";

export const GET = handler(async (_request, { params }) => {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return fail("Product not found.", 404);
  // Public payload: strip internal-only fields.
  const { lowStockThreshold, soldCount, ...pub } = product;
  return ok({ product: pub });
});
