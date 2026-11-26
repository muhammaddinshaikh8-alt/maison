import mongoose from "mongoose";

// Singleton document (key = "main").
const storeSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    storeName: { type: String, default: "Maison Élise" },
    tagline: { type: String, default: "Handcrafted footwear for the modern woman" },
    logo: { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
    announcement: { type: String, default: "Complimentary shipping on orders over PKR 15,000" },
    contact: {
      email: { type: String, default: "hello@maisonelise.com" },
      phone: { type: String, default: "+92 300 0000000" },
      address: { type: String, default: "Hyderabad, Sindh, Pakistan" },
    },
    social: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      tiktok: { type: String, default: "" },
      pinterest: { type: String, default: "" },
    },
    currency: { code: { type: String, default: "PKR" }, symbol: { type: String, default: "PKR" } },
    shipping: {
      flatRate: { type: Number, default: 350, min: 0 },
      freeThreshold: { type: Number, default: 15000, min: 0 },
    },
    tax: { enabled: { type: Boolean, default: false }, rate: { type: Number, default: 0, min: 0, max: 100 }, label: { type: String, default: "Tax" } },
    returnPolicy: {
      type: String,
      default: "Unworn items in their original packaging may be returned within 14 days of delivery for an exchange or refund.",
    },
    payments: {
      codEnabled: { type: Boolean, default: true },
      onlineEnabled: { type: Boolean, default: false },
      provider: { type: String, default: "stripe" },
    },
  },
  { timestamps: true }
);

export default mongoose.models.StoreSettings || mongoose.model("StoreSettings", storeSettingsSchema);
