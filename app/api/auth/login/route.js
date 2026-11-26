import connectDB from "@/lib/db";
import User from "@/models/User";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { loginSchema } from "@/lib/validators";
import { verifyPassword, createSession, dummyHash } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { linkGuestOrdersToAccount } from "@/services/customer-orders";

export const POST = handler(async (request) => {
  const ip = clientIp(request);
  const v = loginSchema.parse(await readJson(request));

  const byIp = rateLimit(`login-ip:${ip}`, { limit: 20, windowMs: 15 * 60_000 });
  const byEmail = rateLimit(`login-email:${v.email}`, { limit: 8, windowMs: 15 * 60_000 });
  if (!byIp.ok || !byEmail.ok) throw new ApiError("Too many sign-in attempts. Please try again in a few minutes.", 429);

  await connectDB();
  const user = await User.findOne({ email: v.email }).select("+passwordHash");
  const valid = await verifyPassword(v.password, user?.passwordHash || dummyHash());
  if (!user || !valid) throw new ApiError("Incorrect email or password.", 401);
  if (user.status !== "active") throw new ApiError("This account has been suspended. Please contact support.", 403);

  user.lastLoginAt = new Date();
  await user.save();
  await linkGuestOrdersToAccount({ id: String(user._id), email: user.email, role: user.role });
  await createSession(user);
  return ok({ user: { name: user.name, email: user.email, role: user.role } });
});
