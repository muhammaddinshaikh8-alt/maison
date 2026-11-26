import Banner from "@/models/Banner";
import { crudRoutes } from "@/lib/admin-api";
import { bannerSchema } from "@/lib/admin-schemas";
import { cleanText } from "@/lib/sanitize";
import { deleteImage } from "@/lib/cloudinary";

const c = crudRoutes({
  Model: Banner,
  schema: bannerSchema,
  prepare: (v) => ({ ...v, eyebrow: cleanText(v.eyebrow, 80), title: cleanText(v.title, 160), subtitle: cleanText(v.subtitle, 400), quote: cleanText(v.quote, 600), author: cleanText(v.author, 80), ctaLabel: cleanText(v.ctaLabel, 40) }),
  beforeDelete: (doc) => deleteImage(doc.image?.publicId),
});
export const PUT = c.update;
export const DELETE = c.remove;
