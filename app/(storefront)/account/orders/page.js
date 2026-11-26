import Link from "next/link";
import { Package } from "lucide-react";
import { requireAccountUser } from "@/lib/account";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { StatusBadge } from "@/components/storefront/OrderStatus";
import { EmptyState } from "@/components/ui/Primitives";
import { getSettings } from "@/services/settings";
import { formatPrice, formatDate } from "@/lib/utils";

export const metadata = { title: "My orders" };

export default async function OrdersPage() {
  const user = await requireAccountUser();
  await connectDB();
  const [orders, settings] = await Promise.all([Order.find({ user: user.id }).sort({ createdAt: -1 }).limit(100).lean(), getSettings()]);
  const sym = settings.currency.symbol;
  if (!orders.length) return <EmptyState icon={Package} title="No orders yet" body="When you place an order it will appear here." action={<Link href="/shop" className="btn btn-primary">Shop now</Link>} />;
  return (
    <div>
      <h2 className="mb-6 text-3xl">My orders</h2>
      <ul className="space-y-4">
        {orders.map((o) => (
          <li key={o._id} className="border border-beige">
            <Link href={`/account/orders/${o.orderNumber}`} className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-cream/50">
              <div><p className="font-medium">{o.orderNumber}</p><p className="text-sm text-taupe">{formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} items</p></div>
              <StatusBadge status={o.status} />
              <p>{formatPrice(o.total, sym)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
