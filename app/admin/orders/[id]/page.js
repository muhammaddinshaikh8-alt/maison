import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { Printer } from "lucide-react";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderManager from "@/components/admin/OrderManager";
import { PageHeader, Badge } from "@/components/admin/ui";
import { getSettings } from "@/services/settings";
import { formatPrice, formatDate, serialize } from "@/lib/utils";

export const metadata = { title: "Order" };

export default async function Page({ params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDB();
  const [doc, s] = await Promise.all([Order.findById(id).populate("user", "name email role").populate("statusHistory.by", "name").lean(), getSettings()]);
  if (!doc) notFound();
  const o = serialize(doc);
  const sym = s.currency.symbol;
  const a = o.shippingAddress;
  return (
    <>
      <PageHeader title={o.orderNumber} subtitle={`Placed ${formatDate(o.createdAt, { hour: "2-digit", minute: "2-digit" })}`} actions={<><Link href="/admin/orders" className="btn btn-outline !min-h-11">Back</Link><Link href={`/admin/orders/${o._id}/invoice`} target="_blank" className="btn btn-primary !min-h-11"><Printer size={16} /> Invoice</Link></>} />
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <section className="admin-card overflow-x-auto">
            <table className="w-full min-w-[520px]"><thead><tr><th className="admin-th">Item</th><th className="admin-th">Price</th><th className="admin-th">Qty</th><th className="admin-th text-right">Total</th></tr></thead>
              <tbody>{o.items.map((it, i) => <tr key={i}><td className="admin-td"><div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}{it.image ? <img src={it.image} alt="" className="h-12 w-10 rounded object-cover" /> : <div className="h-12 w-10 rounded bg-cream" />}<div><div className="font-medium">{it.name}</div><div className="text-xs text-taupe">{it.color} · Size {it.size} · {it.sku}</div></div></div></td><td className="admin-td">{formatPrice(it.unitPrice, sym)}</td><td className="admin-td">{it.quantity}</td><td className="admin-td text-right">{formatPrice(it.lineTotal, sym)}</td></tr>)}</tbody></table>
            <dl className="space-y-1.5 border-t border-beige p-5 text-sm">
              <div className="flex justify-between"><dt className="text-taupe">Subtotal</dt><dd>{formatPrice(o.subtotal, sym)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between"><dt className="text-taupe">Discount ({o.couponCode})</dt><dd>− {formatPrice(o.discount, sym)}</dd></div>}
              <div className="flex justify-between"><dt className="text-taupe">Shipping</dt><dd>{formatPrice(o.shipping, sym)}</dd></div>
              {o.tax > 0 && <div className="flex justify-between"><dt className="text-taupe">Tax</dt><dd>{formatPrice(o.tax, sym)}</dd></div>}
              <div className="flex justify-between border-t border-beige pt-3 font-serif text-2xl"><dt>Total</dt><dd>{formatPrice(o.total, sym)}</dd></div>
            </dl>
          </section>
          <div className="grid gap-6 md:grid-cols-2">
            <section className="admin-card p-5"><h2 className="mb-3 text-2xl">Customer</h2><p className="font-medium">{o.customer.name}</p><p className="text-sm text-taupe">{o.customer.email}<br />{o.customer.phone}</p><Link href={`/admin/customers/${o.user?.role === "customer" ? o.user._id : o._id}`} className="link-underline mt-3 inline-block text-xs uppercase tracking-[0.14em]">{o.user?.role === "customer" ? "View profile" : "View customer details"}</Link></section>
            <section className="admin-card p-5"><h2 className="mb-3 text-2xl">Ship to</h2><address className="text-sm not-italic text-taupe">{a.fullName}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city} {a.postalCode}{a.state && `, ${a.state}`}<br />{a.country}<br />{a.phone}</address></section>
          </div>
          {o.notes && <section className="admin-card p-5"><h2 className="mb-2 text-2xl">Customer note</h2><p className="text-sm">{o.notes}</p></section>}
          <section className="admin-card p-5"><h2 className="mb-4 text-2xl">History</h2><ol className="space-y-3 text-sm">{[...o.statusHistory].reverse().map((h, i) => <li key={i} className="flex flex-wrap items-center gap-3"><Badge value={h.status} /><span className="text-taupe">{formatDate(h.at, { hour: "2-digit", minute: "2-digit" })}{h.by?.name && ` · ${h.by.name}`}</span>{h.note && <span>— {h.note}</span>}</li>)}</ol></section>
        </div>
        <div><p className="mb-3 text-sm text-taupe">Payment: <Badge value={o.paymentStatus} /> · {o.paymentMethod === "cod" ? "Cash on delivery" : "Online"}</p><OrderManager order={o} /></div>
      </div>
    </>
  );
}
