import { z } from "zod";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { passwordSchema } from "@/lib/validators";
import { requireUser, verifyPassword, hashPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ currentPassword: z.string().min(1, "Enter your current password").max(100), newPassword: passwordSchema });

export const POST = handler(async (request) => {
  const me = await requireUser();
  const rl = rateLimit(`chpw:${me.id}`, { limit: 6, windowMs: 15 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many attempts. Please try again later.", 429);

  const v = schema.parse(await readJson(request));
  await connectDB();
  const user = await User.findById(me.id).select("+passwordHash");
  if (!(await verifyPassword(v.currentPassword, user.passwordHash))) throw new ApiError("Your current password is incorrect.", 400);
  if (v.currentPassword === v.newPassword) throw new ApiError("Choose a password different from your current one.", 400);
  user.passwordHash = await hashPassword(v.newPassword);
  await user.save();
  return ok({ message: "Password updated." });
});
