import Link from "next/link";
import { requireAccountUser } from "@/lib/account";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Wishlist from "@/models/Wishlist";
import Address from "@/models/Address";
import { StatusBadge } from "@/components/storefront/OrderStatus";
import { getSettings } from "@/services/settings";
import { formatPrice, formatDate } from "@/lib/utils";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireAccountUser();
  await connectDB();
  const [orders, orderCount, wl, addrCount, settings] = await Promise.all([
    Order.find({ user: user.id }).sort({ createdAt: -1 }).limit(3).lean(),
    Order.countDocuments({ user: user.id }),
    Wishlist.findOne({ user: user.id }).lean(),
    Address.countDocuments({ user: user.id }),
    getSettings(),
  ]);
  const sym = settings.currency.symbol;
  const stats = [
    { label: "Orders", value: orderCount, href: "/account/orders" },
    { label: "Wishlist", value: wl?.products?.length || 0, href: "/account/wishlist" },
    { label: "Addresses", value: addrCount, href: "/account/addresses" },
  ];
  return (
    <div className="space-y-12">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border border-beige p-6 transition hover:border-espresso">
            <p className="font-serif text-5xl">{s.value}</p>
            <p className="eyebrow mt-2">{s.label}</p>
          </Link>
        ))}
      </div>
      <section>
        <div className="mb-5 flex items-end justify-between"><h2 className="text-3xl">Recent orders</h2><Link href="/account/orders" className="link-underline text-xs uppercase tracking-[0.16em]">View all</Link></div>
        {orders.length === 0 ? (
          <p className="border border-beige p-8 text-center text-taupe">You haven’t placed an order yet. <Link href="/shop" className="link-underline text-charcoal">Start shopping</Link></p>
        ) : (
          <ul className="divide-y divide-beige border border-beige">
            {orders.map((o) => (
              <li key={o._id}>
                <Link href={`/account/orders/${o.orderNumber}`} className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-cream/50">
                  <div><p className="font-medium">{o.orderNumber}</p><p className="text-sm text-taupe">{formatDate(o.createdAt)}</p></div>
                  <StatusBadge status={o.status} />
                  <p>{formatPrice(o.total, sym)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="border border-beige p-6">
        <p className="eyebrow mb-3">Personal information</p>
        <p>{user.name}</p><p className="text-taupe">{user.email}{user.phone && ` · ${user.phone}`}</p>
        <Link href="/account/profile" className="link-underline mt-4 inline-block text-xs uppercase tracking-[0.16em]">Edit</Link>
      </section>
    </div>
  );
}
