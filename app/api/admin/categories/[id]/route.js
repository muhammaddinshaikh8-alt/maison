import Category from "@/models/Category";
import Product from "@/models/Product";
import { crudRoutes } from "@/lib/admin-api";
import { categorySchema } from "@/lib/admin-schemas";
import { ApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { cleanText } from "@/lib/sanitize";
import { deleteImage } from "@/lib/cloudinary";

const c = crudRoutes({
  Model: Category,
  schema: categorySchema,
  prepare: (v) => ({ ...v, name: cleanText(v.name, 80), description: cleanText(v.description, 600), slug: slugify(v.slug || v.name) }),
  beforeDelete: async (doc) => {
    const n = await Product.countDocuments({ category: doc._id });
    if (n > 0) throw new ApiError(`This category has ${n} product${n > 1 ? "s" : ""}. Move or delete them first.`, 409);
    await deleteImage(doc.image?.publicId);
  },
});
export const PUT = c.update;
export const DELETE = c.remove;
