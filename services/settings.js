import "server-only";
import { cache } from "react";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";
import { serialize } from "@/lib/utils";

// Returns the singleton settings document, creating it with defaults on first use.
export const getSettings = cache(async () => {
  await connectDB();
  let doc = await StoreSettings.findOne({ key: "main" }).lean();
  if (!doc) {
    try {
      doc = (await StoreSettings.create({ key: "main" })).toObject();
    } catch {
      doc = await StoreSettings.findOne({ key: "main" }).lean();
    }
  }
  return serialize(doc);
});

// Public-safe subset for client components.
export function publicSettings(s) {
  return {
    storeName: s.storeName,
    tagline: s.tagline,
    logo: s.logo,
    announcement: s.announcement,
    contact: s.contact,
    social: s.social,
    currency: s.currency,
    shipping: s.shipping,
    tax: s.tax,
    returnPolicy: s.returnPolicy,
    payments: { codEnabled: s.payments?.codEnabled, onlineEnabled: s.payments?.onlineEnabled },
  };
}
