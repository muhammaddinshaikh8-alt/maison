import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 40 },
    description: { type: String, default: "", maxlength: 200 },
    type: { type: String, enum: ["percentage", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number, min: 0, default: null }, // cap for percentage coupons
    minOrderAmount: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

couponSchema.pre("validate", function () {
  if (this.type === "percentage" && this.value > 100) this.invalidate("value", "Percentage cannot exceed 100.");
});

export default mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
