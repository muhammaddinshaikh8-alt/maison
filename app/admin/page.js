import Link from "next/link";
import { getDashboardStats } from "@/services/admin-stats";
import { getSettings } from "@/services/settings";
import DashboardCharts from "@/components/admin/DashboardCharts";
import { PageHeader, Badge } from "@/components/admin/ui";
import { formatPrice, formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const [s, settings] = await Promise.all([getDashboardStats(), getSettings()]);
  const sym = settings.currency.symbol;
  const cards = [
    { label: "Total revenue", value: formatPrice(s.revenue, sym), href: "/admin/orders" },
    { label: "Total orders", value: s.orders, href: "/admin/orders" },
    { label: "Products", value: s.products, href: "/admin/products" },
    { label: "Customers", value: s.customers, href: "/admin/customers" },
    { label: "Pending orders", value: s.pending, href: "/admin/orders?status=pending" },
    { label: "Completed orders", value: s.completed, href: "/admin/orders?status=delivered" },
    { label: "Cancelled orders", value: s.cancelled, href: "/admin/orders?status=cancelled" },
    { label: "Low / out of stock", value: `${s.lowStock.length} / ${s.outOfStock}`, href: "/admin/inventory" },
  ];
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Live figures from your store." />
      <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="admin-card p-5 transition hover:border-espresso">
            <p className="eyebrow">{c.label}</p>
            <p className="mt-2 font-serif text-3xl md:text-4xl">{c.value}</p>
          </Link>
        ))}
      </div>
      <DashboardCharts months={s.months} days={s.days} symbol={sym} />
      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="admin-card overflow-x-auto">
          <div className="flex items-center justify-between p-5 pb-2"><h2 className="text-2xl">Recent orders</h2><Link href="/admin/orders" className="link-underline text-xs uppercase tracking-[0.14em]">View all</Link></div>
          {s.recent.length === 0 ? <p className="px-5 py-12 text-center text-taupe">No orders yet.</p> : (
            <table className="w-full min-w-[520px]"><thead><tr><th className="admin-th">Order</th><th className="admin-th">Customer</th><th className="admin-th">Status</th><th className="admin-th text-right">Total</th></tr></thead>
              <tbody>{s.recent.map((o) => (
                <tr key={o._id}><td className="admin-td"><Link href={`/admin/orders/${o._id}`} className="font-medium underline-offset-4 hover:underline">{o.orderNumber}</Link><div className="text-xs text-taupe">{formatDate(o.createdAt)}</div></td><td className="admin-td">{o.customer?.name}</td><td className="admin-td"><Badge value={o.status} /></td><td className="admin-td text-right">{formatPrice(o.total, sym)}</td></tr>
              ))}</tbody></table>
          )}
        </section>
        <div className="space-y-6">
          <section className="admin-card p-5">
            <h2 className="mb-3 text-2xl">Top sellers</h2>
            {s.top.length === 0 ? <p className="py-6 text-center text-taupe">No sales yet.</p> : <ol className="space-y-3">{s.top.map((t, i) => (<li key={t._id} className="flex items-center justify-between gap-3 text-sm"><span className="truncate"><span className="mr-2 text-taupe">{i + 1}.</span>{t.name}</span><span className="shrink-0 text-taupe">{t.units} sold</span></li>))}</ol>}
          </section>
          <section className="admin-card p-5">
            <h2 className="mb-3 text-2xl">Low stock</h2>
            {s.lowStock.length === 0 ? <p className="py-6 text-center text-taupe">All stocked up.</p> : <ul className="space-y-2 text-sm">{s.lowStock.map((p) => (<li key={p._id} className="flex justify-between"><Link href={`/admin/products/${p._id}`} className="truncate hover:underline">{p.name}</Link><span className="text-danger">{p.totalStock} left</span></li>))}</ul>}
          </section>
        </div>
      </div>
    </>
  );
}
