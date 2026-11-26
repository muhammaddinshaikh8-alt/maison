import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "", maxlength: 600 },
    image: { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
    status: { type: String, enum: ["active", "inactive"], default: "active", index: true },
    // Smart categories (e.g. "New Arrivals") resolve from product flags instead of assignment.
    smartType: { type: String, enum: ["none", "new", "bestseller"], default: "none" },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Category || mongoose.model("Category", categorySchema);
