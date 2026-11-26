import { z } from "zod";

const img = z.object({ url: z.string().url().max(600), publicId: z.string().max(300).optional().default(""), alt: z.string().max(200).optional().default("") });
const money = z.coerce.number().min(0).max(100_000_000);

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  slug: z.string().trim().max(100).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  image: z.object({ url: z.string().max(600).optional().default(""), publicId: z.string().max(300).optional().default("") }).optional().default({ url: "", publicId: "" }),
  status: z.enum(["active", "inactive"]).default("active"),
  smartType: z.enum(["none", "new", "bestseller"]).default("none"),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3, "Code must be at least 3 characters").max(40).regex(/^[A-Za-z0-9_-]+$/, "Letters, numbers, - and _ only"),
  description: z.string().trim().max(200).optional().default(""),
  type: z.enum(["percentage", "fixed"]),
  value: z.coerce.number().positive("Value must be greater than 0"),
  maxDiscount: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().min(0).nullable()),
  minOrderAmount: z.coerce.number().min(0).default(0),
  expiresAt: z.preprocess((v) => (v ? new Date(v) : null), z.date().nullable()),
  usageLimit: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(1).nullable()),
  isActive: z.boolean().default(true),
});

export const bannerSchema = z.object({
  type: z.enum(["hero", "promo", "collection", "testimonial", "gallery"]),
  eyebrow: z.string().trim().max(80).optional().default(""),
  title: z.string().trim().max(160).optional().default(""),
  subtitle: z.string().trim().max(400).optional().default(""),
  image: z.object({ url: z.string().max(600).optional().default(""), publicId: z.string().max(300).optional().default("") }).optional().default({ url: "", publicId: "" }),
  ctaLabel: z.string().trim().max(40).optional().default(""),
  ctaLink: z.string().trim().max(300).optional().default("").refine((v) => !v || v.startsWith("/") || /^https?:\/\//.test(v), "Link must start with / or https://"),
  quote: z.string().trim().max(600).optional().default(""),
  author: z.string().trim().max(80).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(160),
  sku: z.string().trim().min(2, "SKU is required").max(60),
  description: z.string().trim().max(5000).optional().default(""),
  price: money.refine((v) => v > 0, "Price must be greater than 0"),
  salePrice: z.preprocess((v) => (v === "" || v == null ? null : v), money.nullable()),
  category: z.string().min(1, "Choose a category"),
  images: z.array(img).max(10).default([]),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(40), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid color") })).max(20).default([]),
  variants: z.array(z.object({ _id: z.string().optional(), size: z.string().trim().min(1).max(10), color: z.string().trim().min(1).max(40), sku: z.string().trim().max(80).optional().default(""), stock: z.coerce.number().int().min(0).max(100000) })).max(200).default([]),
  specifications: z.array(z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(200) })).max(20).default([]),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  status: z.enum(["published", "draft"]).default("published"),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000).default(5),
});

export const settingsSchema = z.object({
  storeName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(200).optional().default(""),
  logo: z.object({ url: z.string().max(600).optional().default(""), publicId: z.string().max(300).optional().default("") }).optional(),
  announcement: z.string().trim().max(200).optional().default(""),
  contact: z.object({ email: z.string().trim().email().or(z.literal("")), phone: z.string().trim().max(40), address: z.string().trim().max(200) }),
  social: z.object({ instagram: z.string().trim().max(300), facebook: z.string().trim().max(300), tiktok: z.string().trim().max(300), pinterest: z.string().trim().max(300) }),
  currency: z.object({ code: z.string().trim().min(2).max(5).toUpperCase(), symbol: z.string().trim().min(1).max(6) }),
  shipping: z.object({ flatRate: z.coerce.number().min(0), freeThreshold: z.coerce.number().min(0) }),
  tax: z.object({ enabled: z.boolean(), rate: z.coerce.number().min(0).max(100), label: z.string().trim().max(30) }),
  returnPolicy: z.string().trim().max(2000),
  payments: z.object({ codEnabled: z.boolean(), onlineEnabled: z.boolean(), provider: z.string().trim().max(30).optional().default("stripe") }),
});
