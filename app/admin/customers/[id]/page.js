import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Order from "@/models/Order";
import Address from "@/models/Address";
import CustomerStatus from "@/components/admin/CustomerStatus";
import { PageHeader, Badge } from "@/components/admin/ui";
import { getSettings } from "@/services/settings";
import { formatPrice, formatDate } from "@/lib/utils";

export const metadata = { title: "Customer" };

export default async function Page({ params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  const [matchedUser, linkedOrder, settings] = await Promise.all([
    User.findOne({ _id: id, role: "customer" }).lean(),
    Order.findById(id).populate("user", "name email role").lean(),
    getSettings(),
  ]);
  // A guest-order link may have been opened after login linked that order to an account.
  const user = matchedUser || (linkedOrder?.user?.role === "customer" ? linkedOrder.user : null);
  const guestOrder = user ? null : linkedOrder;
  if (!user && !guestOrder) notFound();

  const guestEmail = guestOrder?.customer?.email?.trim();
  const [orders, addresses] = await Promise.all([
    user
      ? Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(100).lean()
      : Order.find({ user: null, "customer.email": guestEmail }).sort({ createdAt: -1 }).limit(100).lean(),
    user ? Address.find({ user: user._id }).sort({ isDefault: -1, createdAt: -1 }).lean() : Promise.resolve([]),
  ]);

  const customer = user || guestOrder.customer;
  const symbol = settings.currency.symbol;
  const completedOrders = orders.filter((order) => !["cancelled", "returned"].includes(order.status));
  const spent = completedOrders.reduce((total, order) => total + order.total, 0);

  return (
    <>
      <PageHeader
        title={customer.name || "Customer"}
        subtitle={user ? `Customer since ${formatDate(user.createdAt)}` : "Guest checkout customer"}
        actions={<Link href="/admin/customers" className="btn btn-outline !min-h-11">Back to customers</Link>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <section className="admin-card p-5">
          <p className="eyebrow">Lifetime spend</p>
          <p className="mt-2 font-serif text-3xl">{formatPrice(spent, symbol)}</p>
        </section>
        <section className="admin-card p-5">
          <p className="eyebrow">Orders</p>
          <p className="mt-2 font-serif text-3xl">{orders.length}</p>
        </section>
        <section className="admin-card p-5">
          <p className="eyebrow">Customer type</p>
          <p className="mt-3"><Badge value={user ? user.status : "guest"} label={user ? user.status : "Guest checkout"} /></p>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_2fr]">
        <div className="space-y-6">
          <section className="admin-card p-5">
            <h2 className="mb-4 text-2xl">Profile</h2>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-taupe">Email</dt><dd className="break-all font-medium">{customer.email || "Not provided"}</dd></div>
              <div><dt className="text-taupe">Phone</dt><dd className="font-medium">{customer.phone || "Not provided"}</dd></div>
              {user && <div><dt className="text-taupe">Last sign-in</dt><dd className="font-medium">{user.lastLoginAt ? formatDate(user.lastLoginAt) : "Not signed in yet"}</dd></div>}
            </dl>
            {user && <div className="mt-5 border-t border-beige pt-4"><CustomerStatus id={String(user._id)} status={user.status} /></div>}
            {!user && <p className="mt-4 border-t border-beige pt-4 text-sm text-taupe">This customer checked out without creating an account.</p>}
          </section>

          <section className="admin-card p-5">
            <h2 className="mb-4 text-2xl">Addresses</h2>
            {addresses.length === 0 ? (
              <p className="text-sm text-taupe">{user ? "No saved addresses." : "Guest shipping addresses are shown with each order."}</p>
            ) : addresses.map((address) => (
              <address key={String(address._id)} className="mb-4 border-b border-beige pb-4 text-sm not-italic text-taupe last:mb-0 last:border-0 last:pb-0">
                <strong className="font-medium text-charcoal">{address.label}{address.isDefault ? " · Default" : ""}</strong><br />
                {address.fullName}<br />{address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                {[address.city, address.state, address.postalCode].filter(Boolean).join(", ")}<br />{address.country}
              </address>
            ))}
          </section>
        </div>

        <section className="admin-card overflow-x-auto">
          <div className="flex items-end justify-between gap-4 p-5 pb-3">
            <h2 className="text-2xl">Order history</h2>
            <span className="text-sm text-taupe">{orders.length} total</span>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-taupe">No orders found for this customer.</p>
          ) : (
            <table className="w-full min-w-[560px]">
              <thead><tr><th className="admin-th">Order</th><th className="admin-th">Date</th><th className="admin-th">Status</th><th className="admin-th text-right">Total</th></tr></thead>
              <tbody>{orders.map((order) => (
                <tr key={String(order._id)}>
                  <td className="admin-td"><Link href={`/admin/orders/${order._id}`} className="font-medium hover:underline">{order.orderNumber}</Link></td>
                  <td className="admin-td text-sm text-taupe">{formatDate(order.createdAt)}</td>
                  <td className="admin-td"><Badge value={order.status} /></td>
                  <td className="admin-td text-right">{formatPrice(order.total, symbol)}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
