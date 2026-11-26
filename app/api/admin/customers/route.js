import User from "@/models/User";
import Order from "@/models/Order";
import { adminRoute } from "@/lib/admin-api";
import { ok } from "@/lib/api";
import { escapeRegex, serialize } from "@/lib/utils";

export const GET = adminRoute(async (request) => {
  const sp = request.nextUrl.searchParams;
  const q = String(sp.get("q") || "").trim().slice(0, 80);
  const rx = q ? new RegExp(escapeRegex(q), "i") : null;
  const userFilter = { role: "customer" };
  const guestFilter = { user: null };
  if (rx) {
    userFilter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    guestFilter.$or = [{ "customer.name": rx }, { "customer.email": rx }, { "customer.phone": rx }];
  }
  const page = Math.max(1, parseInt(sp.get("page"), 10) || 1);
  const limit = 20;

  const [users, guests] = await Promise.all([
    User.find(userFilter).select("name email phone createdAt status").lean(),
    Order.aggregate([
      { $match: guestFilter },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: { $toLower: "$customer.email" },
          name: { $first: "$customer.name" },
          email: { $first: "$customer.email" },
          phone: { $first: "$customer.phone" },
          createdAt: { $min: "$createdAt" },
          lastOrderId: { $first: "$_id" },
          orders: { $sum: { $cond: [{ $in: ["$status", ["cancelled", "returned"]] }, 0, 1] } },
          spent: { $sum: { $cond: [{ $in: ["$status", ["cancelled", "returned"]] }, 0, "$total"] } },
        },
      },
      { $lookup: { from: User.collection.name, localField: "_id", foreignField: "email", as: "registered" } },
      { $match: { "registered.0": { $exists: false } } },
      {
        $project: {
          _id: "$lastOrderId", name: 1, email: 1, phone: 1, createdAt: 1,
          orders: 1, spent: 1, status: { $literal: "guest" }, isGuest: { $literal: true },
        },
      },
    ]),
  ]);

  const userIds = users.map((user) => user._id);
  const stats = userIds.length
    ? await Order.aggregate([
        { $match: { user: { $in: userIds }, status: { $nin: ["cancelled", "returned"] } } },
        { $group: { _id: "$user", orders: { $sum: 1 }, spent: { $sum: "$total" } } },
      ])
    : [];
  const statsByUser = new Map(stats.map((stat) => [String(stat._id), stat]));
  const items = [
    ...users.map((user) => {
      const stat = statsByUser.get(String(user._id));
      return { ...user, orders: stat?.orders || 0, spent: stat?.spent || 0, isGuest: false };
    }),
    ...guests,
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const total = items.length;
  return ok({
    items: serialize(items.slice((page - 1) * limit, page * limit)),
    total,
    page,
    pages: Math.ceil(total / limit),
  });
});
