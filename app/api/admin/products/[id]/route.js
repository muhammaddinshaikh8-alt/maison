import Product from "@/models/Product";
import Wishlist from "@/models/Wishlist";
import { adminRoute } from "@/lib/admin-api";
import { ok, readJson, ApiError } from "@/lib/api";
import { productSchema } from "@/lib/admin-schemas";
import { updateProduct } from "@/services/admin-products";
import { deleteImage } from "@/lib/cloudinary";
import { serialize } from "@/lib/utils";

export const GET = adminRoute(async (_r, { params }) => {
  const { id } = await params;
  const p = await Product.findById(id).lean();
  if (!p) throw new ApiError("Product not found.", 404);
  return ok({ product: serialize(p) });
});

export const PUT = adminRoute(async (request, { params }, admin) => {
  const { id } = await params;
  const v = productSchema.parse(await readJson(request));
  const doc = await updateProduct(id, v, admin.id);
  return ok({ product: serialize(doc.toObject()) });
});

export const DELETE = adminRoute(async (_r, { params }) => {
  const { id } = await params;
  const p = await Product.findById(id);
  if (!p) throw new ApiError("Product not found.", 404);
  await Promise.allSettled(p.images.map((i) => deleteImage(i.publicId)));
  await Wishlist.updateMany({}, { $pull: { products: p._id } });
  await p.deleteOne(); // past orders keep their own item snapshots
  return ok({});
});
