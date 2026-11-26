import crypto from "crypto";
import { z } from "zod";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { passwordSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const schema = z.object({ token: z.string().min(32).max(128), password: passwordSchema });

export const POST = handler(async (request) => {
  const rl = rateLimit(`reset:${clientIp(request)}`, { limit: 10, windowMs: 60 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many attempts. Please try again later.", 429);

  const { token, password } = schema.parse(await readJson(request));
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  await connectDB();
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select("+resetTokenHash +resetTokenExpires");
  if (!user) throw new ApiError("This reset link is invalid or has expired.", 400);

  user.passwordHash = await hashPassword(password);
  user.resetTokenHash = undefined; // single use
  user.resetTokenExpires = undefined;
  await user.save();
  return ok({ message: "Your password has been updated. You can now sign in." });
});
