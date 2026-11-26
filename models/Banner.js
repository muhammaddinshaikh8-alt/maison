import mongoose from "mongoose";

// One model powers every editable homepage content block, distinguished by `type`.
//   hero         – homepage hero slides
//   promo        – editorial promotional banners
//   collection   – featured collections
//   testimonial  – customer testimonials (uses quote/author fields)
//   gallery      – Instagram-style gallery tiles
const bannerSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["hero", "promo", "collection", "testimonial", "gallery"], required: true, index: true },
    eyebrow: { type: String, default: "", maxlength: 80 },
    title: { type: String, default: "", maxlength: 160 },
    subtitle: { type: String, default: "", maxlength: 400 },
    image: { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
    ctaLabel: { type: String, default: "", maxlength: 40 },
    ctaLink: { type: String, default: "", maxlength: 300 },
    // testimonials
    quote: { type: String, default: "", maxlength: 600 },
    author: { type: String, default: "", maxlength: 80 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.Banner || mongoose.model("Banner", bannerSchema);
