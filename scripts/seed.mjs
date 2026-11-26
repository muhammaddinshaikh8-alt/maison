// Usage: npm run seed            (idempotent – safe to re-run)
//        npm run seed -- --demo  (also loads the sample catalog + homepage content)
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import Banner from "../models/Banner.js";
import StoreSettings from "../models/StoreSettings.js";
import InventoryTransaction from "../models/InventoryTransaction.js";

const demo = process.argv.includes("--demo");
const uri = process.env.MONGODB_URI;
if (!uri) { console.error("MONGODB_URI is not set (.env.local or environment)."); process.exit(1); }

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

await mongoose.connect(uri);

// ── Settings + admin (always) ────────────────────────────────
await StoreSettings.updateOne({ key: "main" }, { $setOnInsert: { key: "main" } }, { upsert: true });

const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (email && password) {
  if (password.length < 8) { console.error("ADMIN_PASSWORD must be at least 8 characters."); process.exit(1); }
  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({ name: "Store Admin", email, passwordHash: await bcrypt.hash(password, 12), role: "admin" });
    console.log(`✓ Admin created: ${email}`);
  } else if (existing.role !== "admin") {
    existing.role = "admin"; await existing.save(); console.log(`✓ Promoted existing user to admin: ${email}`);
  } else console.log(`• Admin already exists: ${email}`);
} else console.log("• ADMIN_EMAIL / ADMIN_PASSWORD not set – no admin created.");

// ── Categories (always) ──────────────────────────────────────
const CATS = [
  ["Flat Slippers", "Soft, supportive flats for everyday elegance.", "none"],
  ["Luxury Slides", "Effortless slip-ons in refined leathers and suedes.", "none"],
  ["Bridal Slippers", "Delicate pieces for your most memorable day.", "none"],
  ["Party Wear", "Statement footwear for evenings and celebrations.", "none"],
  ["Casual Wear", "Relaxed silhouettes for easy days.", "none"],
  ["Heels", "Sculpted heels with considered comfort.", "none"],
  ["Sandals", "Light, open styles for warmer days.", "none"],
  ["Everyday Essentials", "Wardrobe staples made to be worn daily.", "none"],
  ["New Arrivals", "The latest additions to the collection.", "new"],
  ["Best Sellers", "The pieces our clients return to.", "bestseller"],
];
const cat = {};
for (const [i, [name, description, smartType]] of CATS.entries()) {
  const slug = slugify(name);
  const doc = await Category.findOneAndUpdate({ slug }, { $setOnInsert: { name, slug, description, smartType, sortOrder: i } }, { upsert: true, returnDocument: "after" });
  cat[name] = doc._id;
}
console.log(`✓ ${CATS.length} categories ready`);

if (!demo) { console.log("Done. (Run with --demo to add a sample catalog.)"); await mongoose.disconnect(); process.exit(0); }

// ── Demo catalog ─────────────────────────────────────────────
const COLORS = { Ivory: "#F3EEE4", Champagne: "#C4AD91", Espresso: "#3B2F26", Black: "#1C1B1A", Blush: "#E6C9C0", Taupe: "#8E8176" };
const SIZES = ["36", "37", "38", "39", "40", "41"];
const P = [
  ["Élise Flat Slipper", "Flat Slippers", 8500, null, ["Ivory", "Champagne", "Black"], { isFeatured: true, isBestSeller: true }],
  ["Camille Suede Slide", "Luxury Slides", 11900, 9500, ["Taupe", "Espresso"], { isNewArrival: true, isBestSeller: true }],
  ["Margaux Bridal Slipper", "Bridal Slippers", 15500, null, ["Ivory", "Champagne"], { isFeatured: true }],
  ["Océane Satin Heel", "Heels", 18900, 15900, ["Champagne", "Black", "Blush"], { isNewArrival: true }],
  ["Léa Leather Sandal", "Sandals", 9800, null, ["Espresso", "Taupe"], { isBestSeller: true }],
  ["Aurélie Party Pump", "Party Wear", 21500, null, ["Black", "Champagne"], { isFeatured: true, isNewArrival: true }],
  ["Noémie Everyday Loafer", "Everyday Essentials", 10500, null, ["Espresso", "Black", "Ivory"], { isBestSeller: true }],
  ["Colette Padded Slide", "Casual Wear", 6900, 5500, ["Blush", "Taupe", "Ivory"], {}],
  ["Inès Knot Slipper", "Flat Slippers", 9200, null, ["Blush", "Champagne"], { isNewArrival: true }],
  ["Solène Block Heel", "Heels", 16500, null, ["Espresso", "Ivory"], { isBestSeller: true }],
  ["Amélie Pearl Slide", "Luxury Slides", 13500, null, ["Ivory", "Champagne"], { isFeatured: true }],
  ["Clémence Strappy Sandal", "Sandals", 12500, 9900, ["Black", "Champagne"], {}],
];
let made = 0;
for (const [i, [name, category, price, salePrice, colors, flags]] of P.entries()) {
  const sku = `ME-${String(i + 1).padStart(3, "0")}`;
  if (await Product.exists({ sku })) continue;
  const variants = SIZES.flatMap((s) => colors.map((c) => ({ size: s, color: c, sku: `${sku}-${s}-${c.slice(0, 3).toUpperCase()}`, stock: (i + Number(s)) % 7 === 0 ? 0 : 4 + ((i * 3 + Number(s)) % 9) })));
  const doc = new Product({
    name, slug: slugify(name), sku, category: cat[category], price, salePrice,
    description: `${name} is handcrafted from premium materials with a cushioned insole and a refined finish — designed to feel as good as it looks.`,
    colors: colors.map((c) => ({ name: c, hex: COLORS[c] })), variants,
    specifications: [{ label: "Upper", value: "Genuine leather / suede" }, { label: "Lining", value: "Soft leather" }, { label: "Sole", value: "Cushioned rubber" }, { label: "Made", value: "Handcrafted" }],
    soldCount: 0, ...flags,
  });
  await doc.save();
  await InventoryTransaction.insertMany(doc.variants.filter((v) => v.stock > 0).map((v) => ({ product: doc._id, variantId: v._id, size: v.size, color: v.color, type: "initial", change: v.stock, stockAfter: v.stock, reason: "Seed data" })));
  made++;
}
console.log(`✓ ${made} sample products created (no photos – upload real imagery in Admin → Products)`);

await Coupon.updateOne({ code: "WELCOME10" }, { $setOnInsert: { code: "WELCOME10", description: "10% off first order", type: "percentage", value: 10, minOrderAmount: 5000, isActive: true } }, { upsert: true });
console.log("✓ Coupon WELCOME10 (10% off, min 5,000)");

if ((await Banner.countDocuments()) === 0) {
  await Banner.insertMany([
    { type: "hero", eyebrow: "The Autumn–Winter Collection", title: "Quiet luxury, underfoot", subtitle: "Handcrafted slippers, slides and heels in the softest leathers and suedes.", ctaLabel: "Shop the collection", ctaLink: "/shop", sortOrder: 0 },
    { type: "collection", eyebrow: "Collection", title: "Bridal", ctaLabel: "Explore", ctaLink: "/shop?category=bridal-slippers", sortOrder: 0 },
    { type: "collection", eyebrow: "Collection", title: "Slides", ctaLabel: "Explore", ctaLink: "/shop?category=luxury-slides", sortOrder: 1 },
    { type: "collection", eyebrow: "Collection", title: "Evening", ctaLabel: "Explore", ctaLink: "/shop?category=party-wear", sortOrder: 2 },
    { type: "promo", eyebrow: "Limited", title: "Up to 25% off", subtitle: "Selected styles, while stocks last.", ctaLabel: "Shop sale", ctaLink: "/shop?flag=sale", sortOrder: 0 },
    { type: "promo", eyebrow: "Just landed", title: "New season heels", ctaLabel: "Discover", ctaLink: "/shop?flag=new", sortOrder: 1 },
    { type: "testimonial", quote: "SAMPLE: Replace with a real customer review from Admin → Content.", author: "Sample Customer", rating: 5, sortOrder: 0 },
  ]);
  console.log("✓ Homepage content created (testimonial is a clearly-marked SAMPLE – edit or delete it in Admin → Content)");
}
await mongoose.disconnect();
console.log("Done.");
