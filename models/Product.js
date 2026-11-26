import mongoose from "mongoose";

// One variant = one size + color combination with its own stock and SKU.
const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    sku: { type: String, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    description: { type: String, default: "", maxlength: 5000 },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0, default: null },
    images: [{ url: { type: String, required: true }, publicId: { type: String, default: "" }, alt: { type: String, default: "" } }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    colors: [{ name: { type: String, required: true }, hex: { type: String, default: "#cccccc" } }],
    variants: [variantSchema],
    specifications: [{ label: String, value: String }],
    isFeatured: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    status: { type: String, enum: ["published", "draft"], default: "published", index: true },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    // Denormalised for fast filtering / sorting; maintained in pre-save + service layer.
    // Price customers actually pay (sale price when set); indexed for price filtering/sorting.
    effectivePrice: { type: Number, default: 0, index: true },
    totalStock: { type: Number, default: 0, index: true },
    soldCount: { type: Number, default: 0, index: true },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", sku: "text" });
productSchema.index({ createdAt: -1 });

productSchema.pre("validate", function () {
  if (this.salePrice != null && this.salePrice >= this.price) {
    this.invalidate("salePrice", "Sale price must be lower than the regular price.");
  }
});

productSchema.pre("save", function () {
  this.effectivePrice = this.salePrice != null && this.salePrice < this.price ? this.salePrice : this.price;
  this.totalStock = (this.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0);
});

export default mongoose.models.Product || mongoose.model("Product", productSchema);
