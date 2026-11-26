import connectDB from "@/lib/db";
import User from "@/models/User";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { registerSchema } from "@/lib/validators";
import { hashPassword, createSession } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { cleanText } from "@/lib/sanitize";
import { linkGuestOrdersToAccount } from "@/services/customer-orders";

export const POST = handler(async (request) => {
  const rl = rateLimit(`register:${clientIp(request)}`, { limit: 6, windowMs: 60 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many sign-up attempts. Please try again later.", 429);

  const v = registerSchema.parse(await readJson(request));
  await connectDB();
  if (await User.exists({ email: v.email })) throw new ApiError("An account with this email already exists.", 409);

  // Role is always "customer" here – admins are created only via the seed script / admin panel.
  const user = await User.create({
    name: cleanText(v.name, 100),
    email: v.email,
    phone: cleanText(v.phone || "", 30),
    passwordHash: await hashPassword(v.password),
    role: "customer",
  });
  await linkGuestOrdersToAccount({ id: String(user._id), email: user.email, role: user.role });
  await createSession(user);
  return ok({ user: { name: user.name, email: user.email, role: user.role } }, 201);
});
