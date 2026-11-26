"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { api } from "@/lib/client-api";
import { Badge, Empty, Loading, PageHeader, Pager } from "./ui";
import { useToast } from "./AdminShell";
import { formatPrice, formatDate } from "@/lib/utils";

const STATUSES = ["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export default function OrdersTable({ symbol, initialStatus = "all" }) {
  const toast = useToast();
  const [q, setQ] = useState(""), [status, setStatus] = useState(initialStatus), [payment, setPayment] = useState("all"), [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const load = useCallback(async () => {
    setLoadError(null);
    try { setData(await api(`/api/admin/orders?${new URLSearchParams({ page, status, payment, ...(q && { q }) })}`)); } catch (e) { toast(e.message, "error"); setData(null); setLoadError(e); }
  }, [q, status, payment, page, toast]);
  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);
  return (
    <>
      <PageHeader title="Orders" />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Order #, name, email or phone" className="w-full rounded border border-beige bg-white py-2 pl-9 pr-3 text-sm" aria-label="Search orders" /></div>
        <select value={payment} onChange={(e) => { setPayment(e.target.value); setPage(1); }} className="rounded border border-beige bg-white px-3 py-2 text-sm" aria-label="Payment status"><option value="all">All payments</option><option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="refunded">Refunded</option><option value="failed">Failed</option></select>
      </div>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist">{STATUSES.map((s) => <button key={s} role="tab" aria-selected={status === s} onClick={() => { setStatus(s); setPage(1); }} className={`rounded-full border px-4 py-1.5 text-sm capitalize ${status === s ? "border-espresso bg-espresso text-ivory" : "border-beige bg-white"}`}>{s}</button>)}</div>
      <div className="admin-card overflow-x-auto">
        {loadError ? <div className="p-8 text-center" role="alert">
          <p className="text-sm text-danger">{loadError.message}</p>
          {loadError.status === 401 && <Link href="/login?next=/admin/orders" className="link-underline mt-2 inline-block text-sm">Sign in again</Link>}
          <button type="button" onClick={load} className="link-underline mt-2 block w-full text-sm">Try again</button>
        </div> : !data ? <Loading /> : data.items.length === 0 ? <Empty>No orders match.</Empty> : (
          <table className="w-full min-w-[760px]">
            <thead><tr><th className="admin-th">Order</th><th className="admin-th">Customer</th><th className="admin-th">Status</th><th className="admin-th">Payment</th><th className="admin-th text-right">Total</th></tr></thead>
            <tbody>{data.items.map((o) => (
              <tr key={o._id}>
                <td className="admin-td"><Link href={`/admin/orders/${o._id}`} className="font-medium hover:underline">{o.orderNumber}</Link><div className="text-xs text-taupe">{formatDate(o.createdAt)} · {o.itemCount} items</div></td>
                <td className="admin-td">{o.customer.name}<div className="text-xs text-taupe">{o.customer.email}</div></td>
                <td className="admin-td"><Badge value={o.status} /></td>
                <td className="admin-td"><Badge value={o.paymentStatus} /> <span className="ml-1 text-xs uppercase text-taupe">{o.paymentMethod}</span></td>
                <td className="admin-td text-right">{formatPrice(o.total, symbol)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page || 1} pages={data.pages} onPage={setPage} />}
    </>
  );
}
