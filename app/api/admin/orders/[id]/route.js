import { z } from "zod";
import Order, { ORDER_STATUSES, PAYMENT_STATUSES } from "@/models/Order";
import { adminRoute } from "@/lib/admin-api";
import { ok, readJson, ApiError } from "@/lib/api";
import { updateOrder } from "@/services/admin-orders";
import { cleanText } from "@/lib/sanitize";
import { serialize } from "@/lib/utils";

const schema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  trackingNumber: z.string().trim().max(80).optional(),
  carrier: z.string().trim().max(60).optional(),
  note: z.string().trim().max(300).optional(),
});

export const GET = adminRoute(async (_r, { params }) => {
  const { id } = await params;
  const o = await Order.findById(id).populate("user", "name email").populate("statusHistory.by", "name").lean();
  if (!o) throw new ApiError("Order not found.", 404);
  return ok({ order: serialize(o) });
});

export const PATCH = adminRoute(async (request, { params }, admin) => {
  const { id } = await params;
  const v = schema.parse(await readJson(request));
  if (v.trackingNumber !== undefined) v.trackingNumber = cleanText(v.trackingNumber, 80);
  if (v.carrier !== undefined) v.carrier = cleanText(v.carrier, 60);
  if (v.note) v.note = cleanText(v.note, 300);
  const order = await updateOrder(id, v, admin);
  return ok({ order: serialize(order.toObject()) });
});
