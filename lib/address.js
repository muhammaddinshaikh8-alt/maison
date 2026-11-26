import "server-only";
import { z } from "zod";
import { addressSchema } from "@/lib/validators";
import { cleanText } from "@/lib/sanitize";

export const addressInput = addressSchema.extend({
  label: z.string().trim().max(40).optional().default("Home"),
  isDefault: z.boolean().optional().default(false),
});

export function cleanAddress(v) {
  return {
    label: cleanText(v.label, 40) || "Home",
    fullName: cleanText(v.fullName, 100),
    phone: cleanText(v.phone, 20),
    line1: cleanText(v.line1, 200),
    line2: cleanText(v.line2, 200),
    city: cleanText(v.city, 80),
    state: cleanText(v.state, 80),
    postalCode: cleanText(v.postalCode, 20),
    country: cleanText(v.country, 80),
  };
}
