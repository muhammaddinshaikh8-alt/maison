import { z } from "zod";
import connectDB from "@/lib/db";
import Newsletter from "@/models/Newsletter";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const schema = z.object({ email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(160) });

export const POST = handler(async (request) => {
  const rl = rateLimit(`newsletter:${clientIp(request)}`, { limit: 5, windowMs: 10 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many attempts. Please try again later.", 429);

  const { email } = schema.parse(await readJson(request));
  await connectDB();
  const existing = await Newsletter.findOne({ email });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
    }
    return ok({ message: "You’re already on the list — welcome back." });
  }
  await Newsletter.create({ email });
  return ok({ message: "Welcome to the list" }, 201);
});
