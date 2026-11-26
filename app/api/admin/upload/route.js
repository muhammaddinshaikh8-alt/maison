import { adminRoute } from "@/lib/admin-api";
import { ok, ApiError } from "@/lib/api";
import { uploadImage, cloudinaryConfigured } from "@/lib/cloudinary";

const MAX = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export const POST = adminRoute(async (request) => {
  if (!cloudinaryConfigured()) throw new ApiError("Image uploads need Cloudinary. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.", 503);
  const form = await request.formData();
  const files = form.getAll("files").filter((f) => typeof f === "object").slice(0, 10);
  if (!files.length) throw new ApiError("No files received.", 400);
  const folder = ["products", "categories", "banners", "brand"].includes(form.get("folder")) ? form.get("folder") : "products";
  const out = [];
  for (const f of files) {
    if (!TYPES.includes(f.type)) throw new ApiError("Only JPG, PNG, WebP or AVIF images are allowed.", 400);
    if (f.size > MAX) throw new ApiError("Each image must be under 8 MB.", 400);
    out.push(await uploadImage(Buffer.from(await f.arrayBuffer()), `maison/${folder}`));
  }
  return ok({ images: out });
});
