import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/services/settings";
import ProductImage from "@/components/ui/ProductImage";
import ClearCartOnMount from "@/components/storefront/ClearCartOnMount";
import { formatPrice } from "@/lib/utils";
import { ensureString } from "@/lib/sanitize";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order confirmed", robots: { index: false, follow: false } };

export default async function ConfirmationPage({ params, searchParams }) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const email = ensureString(sp.e).toLowerCase();
  await connectDB();
  const order = await Order.findOne({ orderNumber: ensureString(orderNumber) }).lean();
  if (!order) notFound();

  // Access: owner, admin, or someone who knows both the order number and the email on it.
  const user = await getCurrentUser();
  const allowed = (user && (user.role === "admin" || String(order.user) === user.id)) || (email && email === order.customer.email);
  if (!allowed) notFound();

  const settings = await getSettings();
  const sym = settings.currency.symbol;
  const a = order.shippingAddress;

  return (
    <div className="container-luxe py-16 md:py-24">
      <ClearCartOnMount />
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <CheckCircle2 size={44} strokeWidth={1} className="mx-auto text-success" />
          <p className="eyebrow mt-6">Thank you</p>
          <h1 className="mt-3 text-5xl md:text-6xl">Order confirmed</h1>
          <p className="mt-5 text-taupe">Order <strong className="font-medium text-charcoal">{order.orderNumber}</strong> has been received. A confirmation will be sent to {order.customer.email}.</p>
        </div>

        <div className="mt-12 border border-beige">
          <ul className="divide-y divide-beige">
            {order.items.map((it, i) => (
              <li key={i} className="flex gap-4 p-5">
                <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-cream"><ProductImage src={it.image} alt={it.name} sizes="64px" /></div>
                <div className="flex-1">
                  <p className="font-serif text-xl">{it.name}</p>
                  <p className="text-sm text-taupe">{it.color} · Size {it.size} · Qty {it.quantity}</p>
                </div>
                <p className="text-sm">{formatPrice(it.lineTotal, sym)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-beige bg-cream/50 p-5 text-sm">
            <div className="flex justify-between"><dt className="text-taupe">Subtotal</dt><dd>{formatPrice(order.subtotal, sym)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt className="text-taupe">Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>− {formatPrice(order.discount, sym)}</dd></div>}
            <div className="flex justify-between"><dt className="text-taupe">Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping, sym)}</dd></div>
            {order.tax > 0 && <div className="flex justify-between"><dt className="text-taupe">Tax</dt><dd>{formatPrice(order.tax, sym)}</dd></div>}
            <div className="flex justify-between border-t border-beige pt-3 font-serif text-2xl"><dt>Total</dt><dd>{formatPrice(order.total, sym)}</dd></div>
          </dl>
        </div>

        <div className="mt-8 grid gap-8 text-sm sm:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">Delivering to</p>
            <address className="not-italic text-taupe">{a.fullName}<br />{a.line1}{a.line2 && <>, {a.line2}</>}<br />{a.city} {a.postalCode}<br />{a.country}</address>
          </div>
          <div>
            <p className="eyebrow mb-2">Payment</p>
            <p className="text-taupe">{order.paymentMethod === "cod" ? "Cash on delivery" : "Online payment"} · {order.paymentStatus}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="btn btn-primary">Continue shopping</Link>
          {user && <Link href="/account/orders" className="btn btn-outline">View my orders</Link>}
        </div>
      </div>
    </div>
  );
}
