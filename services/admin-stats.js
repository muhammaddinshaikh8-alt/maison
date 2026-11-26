import "server-only";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import { serialize } from "@/lib/utils";

const VALID = { status: { $nin: ["cancelled", "returned"] } };

// Every figure is aggregated from real records.
export async function getDashboardStats() {
  await connectDB();
  const since = new Date(); since.setMonth(since.getMonth() - 11); since.setDate(1); since.setHours(0, 0, 0, 0);
  const day30 = new Date(Date.now() - 29 * 864e5); day30.setHours(0, 0, 0, 0);

  const [rev, statusCounts, productCount, customerCount, lowStock, outStock, recent, top, monthly, daily] = await Promise.all([
    Order.aggregate([{ $match: VALID }, { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    Product.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.find({ $expr: { $and: [{ $gt: ["$totalStock", 0] }, { $lte: ["$totalStock", "$lowStockThreshold"] }] } }).select("name totalStock images").limit(8).lean(),
    Product.countDocuments({ totalStock: 0 }),
    Order.find().sort({ createdAt: -1 }).limit(8).select("orderNumber customer.name total status createdAt").lean(),
    Order.aggregate([
      { $match: VALID }, { $unwind: "$items" },
      { $group: { _id: { id: "$items.product", name: "$items.name" }, units: { $sum: "$items.quantity" }, revenue: { $sum: "$items.lineTotal" } } },
      { $sort: { units: -1 } }, { $limit: 5 },
    ]),
    Order.aggregate([{ $match: { ...VALID, createdAt: { $gte: since } } }, { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { ...VALID, createdAt: { $gte: day30 } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } }]),
  ]);

  const counts = Object.fromEntries(statusCounts.map((s) => [s._id, s.n]));
  const mMap = new Map(monthly.map((m) => [`${m._id.y}-${m._id.m}`, m]));
  const months = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    const m = mMap.get(`${d.getFullYear()}-${d.getMonth() + 1}`);
    months.push({ label: d.toLocaleString("en", { month: "short" }), revenue: m?.revenue || 0, orders: m?.orders || 0 });
  }
  const dMap = new Map(daily.map((x) => [x._id, x]));
  const days = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(day30.getTime() + i * 864e5);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    days.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, revenue: dMap.get(key)?.revenue || 0, orders: dMap.get(key)?.orders || 0 });
  }

  return serialize({
    revenue: rev[0]?.revenue || 0,
    orders: Object.values(counts).reduce((a, b) => a + b, 0),
    products: productCount,
    customers: customerCount,
    pending: (counts.pending || 0) + (counts.confirmed || 0) + (counts.processing || 0),
    completed: counts.delivered || 0,
    cancelled: counts.cancelled || 0,
    statusCounts: counts,
    lowStock, outOfStock: outStock, recent, top: top.map((t) => ({ _id: String(t._id.id), name: t._id.name, units: t.units, revenue: t.revenue })), months, days,
  });
}
