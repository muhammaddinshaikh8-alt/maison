import mongoose from "mongoose";

const inventoryTransactionSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
    size: { type: String, required: true },
    color: { type: String, required: true },
    type: { type: String, enum: ["initial", "adjustment", "sale", "restock", "return", "cancellation"], required: true },
    change: { type: Number, required: true }, // signed delta
    stockAfter: { type: Number, required: true, min: 0 },
    reason: { type: String, default: "", maxlength: 300 },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

inventoryTransactionSchema.index({ createdAt: -1 });

export default mongoose.models.InventoryTransaction || mongoose.model("InventoryTransaction", inventoryTransactionSchema);
