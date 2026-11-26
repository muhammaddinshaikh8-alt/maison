import { notFound } from "next/navigation";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import PrintButton from "@/components/admin/PrintButton";
import { getSettings } from "@/services/settings";
import { formatPrice, formatDate } from "@/lib/utils";

export const metadata = { title: "Invoice" };

export default async function InvoicePage({ params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDB();
  const [o, s] = await Promise.all([Order.findById(id).lean(), getSettings()]);
  if (!o) notFound();
  const sym = s.currency.symbol, a = o.shippingAddress;
  return (
    <div className="mx-auto max-w-3xl rounded bg-white p-8 md:p-12">
      <div className="no-print mb-8 flex justify-end"><PrintButton /></div>
      <div className="flex flex-wrap justify-between gap-6 border-b border-beige pb-8">
        <div><p className="font-serif text-3xl uppercase tracking-[0.12em]">{s.storeName}</p><p className="mt-2 text-sm text-taupe">{s.contact.address}<br />{s.contact.email} · {s.contact.phone}</p></div>
        <div className="text-right"><p className="eyebrow">Invoice</p><p className="font-serif text-3xl">{o.orderNumber}</p><p className="text-sm text-taupe">{formatDate(o.createdAt)}</p></div>
      </div>
      <div className="grid gap-6 py-8 text-sm sm:grid-cols-2">
        <div><p className="eyebrow mb-2">Bill / ship to</p><p className="font-medium">{a.fullName}</p><address className="not-italic text-taupe">{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city} {a.postalCode}<br />{a.country}<br />{a.phone}<br />{o.customer.email}</address></div>
        <div className="sm:text-right"><p className="eyebrow mb-2">Payment</p><p className="text-taupe">{o.paymentMethod === "cod" ? "Cash on delivery" : "Online payment"}<br />Status: {o.paymentStatus}</p></div>
      </div>
      <table className="w-full text-sm"><thead><tr className="border-b border-espresso text-left"><th className="py-2">Item</th><th className="py-2">Qty</th><th className="py-2 text-right">Price</th><th className="py-2 text-right">Total</th></tr></thead>
        <tbody>{o.items.map((it, i) => <tr key={i} className="border-b border-beige"><td className="py-3">{it.name}<div className="text-xs text-taupe">{it.color} · Size {it.size} · {it.sku}</div></td><td>{it.quantity}</td><td className="text-right">{formatPrice(it.unitPrice, sym)}</td><td className="text-right">{formatPrice(it.lineTotal, sym)}</td></tr>)}</tbody></table>
      <dl className="ml-auto mt-6 w-full max-w-xs space-y-1.5 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(o.subtotal, sym)}</dd></div>
        {o.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {formatPrice(o.discount, sym)}</dd></div>}
        <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPrice(o.shipping, sym)}</dd></div>
        {o.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{formatPrice(o.tax, sym)}</dd></div>}
        <div className="flex justify-between border-t border-espresso pt-2 font-serif text-2xl"><dt>Total</dt><dd>{formatPrice(o.total, sym)}</dd></div>
      </dl>
      <p className="mt-12 text-center text-xs text-taupe">Thank you for shopping with {s.storeName}.</p>
    </div>
  );
}
