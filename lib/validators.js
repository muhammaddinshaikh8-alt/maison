import { z } from "zod";
import mongoose from "mongoose";

const objectId = z.string().refine((v) => mongoose.isValidObjectId(v), "Invalid identifier.");
const phone = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number")
  .max(20, "Enter a valid phone number")
  .regex(/^[+\d][\d\s\-()]{5,}$/, "Enter a valid phone number");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100)
  .regex(/[A-Za-z]/, "Password must include a letter")
  .regex(/\d/, "Password must include a number");

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address").max(160);

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the recipient's name").max(100),
  phone,
  line1: z.string().trim().min(5, "Enter your street address").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().max(80).optional().default(""),
  postalCode: z.string().trim().min(3, "Enter your postal code").max(20),
  country: z.string().trim().min(2).max(80).default("Pakistan"),
});

export const cartItemSchema = z.object({
  productId: objectId,
  variantId: objectId,
  quantity: z.coerce.number().int().min(1).max(20),
});

export const quoteSchema = z.object({
  items: z.array(cartItemSchema).max(50),
  couponCode: z.string().trim().max(40).optional().default(""),
});

export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Enter your name").max(100),
    email: emailSchema,
    phone,
  }),
  shippingAddress: addressSchema,
  items: z.array(cartItemSchema).min(1, "Your bag is empty").max(50),
  couponCode: z.string().trim().max(40).optional().default(""),
  paymentMethod: z.enum(["cod", "online"]).default("cod"),
  notes: z.string().trim().max(1000).optional().default(""),
  idempotencyKey: z.string().trim().min(16).max(80),
  saveAddress: z.boolean().optional().default(false),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: emailSchema,
  phone: phone.optional().or(z.literal("")).default(""),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(100),
});
