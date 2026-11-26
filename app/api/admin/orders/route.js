import Order from "@/models/Order";
import { adminRoute } from "@/lib/admin-api";
import { ok } from "@/lib/api";
import { escapeRegex, serialize } from "@/lib/utils";

export const GET = adminRoute(async (request) => {
  const sp = request.nextUrl.searchParams;
  const filter = {};
  const q = String(sp.get("q") || "").trim().slice(0, 80);
  if (q) { const rx = new RegExp(escapeRegex(q), "i"); filter.$or = [{ orderNumber: rx }, { "customer.name": rx }, { "customer.email": rx }, { "customer.phone": rx }]; }
  const status = sp.get("status");
  if (status && status !== "all") filter.status = String(status);
  const payment = sp.get("payment");
  if (payment && payment !== "all") filter.paymentStatus = String(payment);
  const page = Math.max(1, parseInt(sp.get("page")) || 1), limit = 20;
  const [items, total] = await Promise.all([
    Order.find(filter).select("orderNumber customer total status paymentStatus paymentMethod createdAt items").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  return ok({ items: serialize(items.map((o) => ({ ...o, itemCount: o.items.reduce((n, i) => n + i.quantity, 0), items: undefined }))), total, page, pages: Math.ceil(total / limit) });
});
