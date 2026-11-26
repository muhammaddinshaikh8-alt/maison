import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const statics = ["", "/shop", "/collections", "/about", "/contact", "/shipping", "/returns", "/size-guide", "/privacy", "/terms"].map((p) => ({ url: `${site}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.6 }));
  try {
    await connectDB();
    const [products, categories] = await Promise.all([Product.find({ status: "published" }).select("slug updatedAt").lean(), Category.find({ status: "active", smartType: "none" }).select("slug updatedAt").lean()]);
    return [
      ...statics,
      ...categories.map((c) => ({ url: `${site}/shop?category=${c.slug}`, lastModified: c.updatedAt, priority: 0.7 })),
      ...products.map((p) => ({ url: `${site}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly", priority: 0.8 })),
    ];
  } catch {
    return statics; // database unreachable – still serve a valid sitemap
  }
}
