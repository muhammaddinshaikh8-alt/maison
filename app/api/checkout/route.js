import { handler, ok, readJson, ApiError } from "@/lib/api";
import { checkoutSchema } from "@/lib/validators";
import { createOrder } from "@/services/orders";
import { getCurrentUser } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const POST = handler(async (request) => {
  const rl = rateLimit(`checkout:${clientIp(request)}`, { limit: 8, windowMs: 10 * 60_000 });
  if (!rl.ok) throw new ApiError("Too many order attempts. Please wait a few minutes and try again.", 429);

  const input = checkoutSchema.parse(await readJson(request));
  const user = await getCurrentUser(); // optional – guest checkout is allowed
  const { order, duplicate } = await createOrder(input, user);

  return ok(
    {
      duplicate,
      order: { orderNumber: order.orderNumber, total: order.total, email: order.customer.email },
    },
    duplicate ? 200 : 201
  );
});
