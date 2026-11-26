import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAccountUser } from "@/lib/account";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderTracker, { StatusBadge } from "@/components/storefront/OrderStatus";
import ProductImage from "@/components/ui/ProductImage";
import { getSettings } from "@/services/settings";
import { formatPrice, formatDate } from "@/lib/utils";

export const metadata = { title: "Order details" };

export default async function OrderDetail({ params }) {
  const { orderNumber } = await params;
  const user = await requireAccountUser();
  await connectDB();
  // Scoped to the signed-in customer – other customers' orders are never reachable.
  const order = await Order.findOne({ orderNumber: String(orderNumber), user: user.id }).lean();
  if (!order) notFound();
  const sym = (await getSettings()).currency.symbol;
  const a = order.shippingAddress;
  return (
    <div className="space-y-10">
      <Link href="/account/orders" className="link-underline text-xs uppercase tracking-[0.16em] text-taupe">← All orders</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-4xl">{order.orderNumber}</h2><p className="text-taupe">Placed {formatDate(order.createdAt)}</p></div>
        <StatusBadge status={order.status} />
      </div>
      <section className="border border-beige p-6">
        <p className="eyebrow mb-5">Tracking</p>
        <OrderTracker status={order.status} />
        {order.trackingNumber ? <p className="mt-6 text-sm">Tracking number: <strong className="font-medium">{order.trackingNumber}</strong>{order.carrier && ` (${order.carrier})`}</p> : <p className="mt-6 text-sm text-taupe">A tracking number will appear here once your order ships.</p>}
      </section>
      <section className="border border-beige">
        <ul className="divide-y divide-beige">
          {order.items.map((it, i) => (
            <li key={i} className="flex gap-4 p-5">
              <Link href={`/product/${it.slug}`} className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-cream"><ProductImage src={it.image} alt={it.name} sizes="64px" /></Link>
              <div className="flex-1"><p className="font-serif text-xl">{it.name}</p><p className="text-sm text-taupe">{it.color} · Size {it.size} · Qty {it.quantity}</p></div>
              <p className="text-sm">{formatPrice(it.lineTotal, sym)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-beige bg-cream/50 p-5 text-sm">
          <div className="flex justify-between"><dt className="text-taupe">Subtotal</dt><dd>{formatPrice(order.subtotal, sym)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt className="text-taupe">Discount</dt><dd>− {formatPrice(order.discount, sym)}</dd></div>}
          <div className="flex justify-between"><dt className="text-taupe">Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping, sym)}</dd></div>
          {order.tax > 0 && <div className="flex justify-between"><dt className="text-taupe">Tax</dt><dd>{formatPrice(order.tax, sym)}</dd></div>}
          <div className="flex justify-between border-t border-beige pt-3 font-serif text-2xl"><dt>Total</dt><dd>{formatPrice(order.total, sym)}</dd></div>
        </dl>
      </section>
      <div className="grid gap-6 text-sm sm:grid-cols-2">
        <div><p className="eyebrow mb-2">Delivery address</p><address className="not-italic text-taupe">{a.fullName}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city} {a.postalCode}<br />{a.country}<br />{a.phone}</address></div>
        <div><p className="eyebrow mb-2">Payment</p><p className="text-taupe">{order.paymentMethod === "cod" ? "Cash on delivery" : "Online"} · {order.paymentStatus}</p></div>
      </div>
    </div>
  );
}
