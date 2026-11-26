import crypto from "crypto";
import { z } from "zod";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { emailSchema } from "@/lib/validators";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

const schema = z.object({ email: emailSchema });

export const POST = handler(async (request) => {
  const { email } = schema.parse(await readJson(request));
  const a = rateLimit(`forgot-ip:${clientIp(request)}`, { limit: 6, windowMs: 60 * 60_000 });
  const b = rateLimit(`forgot-email:${email}`, { limit: 3, windowMs: 60 * 60_000 });
  if (!a.ok || !b.ok) throw new ApiError("Too many requests. Please try again later.", 429);

  await connectDB();
  const user = await User.findOne({ email, status: "active" });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    // Only a hash of the token is stored, so a database leak can't be used to reset passwords.
    user.resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
    user.resetTokenExpires = new Date(Date.now() + 60 * 60_000);
    await user.save();
    const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const link = `${site}/reset-password?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      text: `Hello ${user.name},\n\nUse the link below to choose a new password. It expires in 1 hour.\n\n${link}\n\nIf you didn't request this, you can ignore this email.`,
    }).catch((e) => console.error("[forgot-password] email failed", e.message));
  }
  // Same response whether or not the account exists (prevents account enumeration).
  return ok({ message: "If an account exists for that email, a reset link is on its way." });
});
