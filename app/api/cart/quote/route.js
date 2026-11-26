import { handler, ok, readJson, ApiError } from "@/lib/api";
import { quoteSchema } from "@/lib/validators";
import { quoteCart } from "@/services/pricing";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const POST = handler(async (request) => {
  const rl = rateLimit(`quote:${clientIp(request)}`, { limit: 90, windowMs: 60_000 });
  if (!rl.ok) throw new ApiError("Too many requests.", 429);
  const body = quoteSchema.parse(await readJson(request));
  const quote = await quoteCart(body);
  // Internal coupon id is not needed client-side.
  const { couponId, couponUsageLimit, ...pub } = quote;
  return ok({ quote: pub });
});
