import { z } from "zod";
import User from "@/models/User";
import Order from "@/models/Order";
import Address from "@/models/Address";
import { adminRoute } from "@/lib/admin-api";
import { ok, readJson, ApiError } from "@/lib/api";
import { serialize } from "@/lib/utils";

export const GET = adminRoute(async (_r, { params }) => {
  const { id } = await params;
  const user = await User.findById(id).lean();
  if (!user) throw new ApiError("Customer not found.", 404);
  const [orders, addresses] = await Promise.all([
    Order.find({ user: id }).select("orderNumber total status paymentStatus createdAt").sort({ createdAt: -1 }).limit(100).lean(),
    Address.find({ user: id }).lean(),
  ]);
  return ok({ customer: serialize(user), orders: serialize(orders), addresses: serialize(addresses) });
});

export const PATCH = adminRoute(async (request, { params }, admin) => {
  const { id } = await params;
  const v = z.object({ status: z.enum(["active", "suspended"]) }).parse(await readJson(request));
  if (id === admin.id) throw new ApiError("You cannot suspend your own account.", 400);
  const user = await User.findOne({ _id: id, role: "customer" });
  if (!user) throw new ApiError("Customer not found.", 404);
  user.status = v.status;
  await user.save();
  return ok({ customer: { status: user.status } });
});
