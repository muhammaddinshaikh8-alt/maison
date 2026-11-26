import { z } from "zod";
import connectDB from "@/lib/db";
import ContactMessage from "@/models/ContactMessage";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { cleanText, cleanMultiline } from "@/lib/sanitize";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(10).max(2000),
});

export const POST = handler(async (request) => {
  const rl = rateLimit(`contact:${clientIp(request)}`, { limit: 4, windowMs: 10 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many messages. Please try again later.", 429);
  const v = schema.parse(await readJson(request));
  await connectDB();
  await ContactMessage.create({ name: cleanText(v.name, 100), email: v.email.toLowerCase(), message: cleanMultiline(v.message, 2000) });
  return ok({}, 201);
});
