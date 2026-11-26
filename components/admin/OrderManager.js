"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { Badge } from "./ui";
import { useToast } from "./AdminShell";
import { Spinner } from "@/components/ui/Primitives";

const NEXT = { pending: ["confirmed", "processing", "cancelled"], confirmed: ["processing", "shipped", "cancelled"], processing: ["shipped", "cancelled"], shipped: ["delivered", "returned", "cancelled"], delivered: ["returned"], cancelled: [], returned: [] };

export default function OrderManager({ order }) {
  const router = useRouter();
  const toast = useToast();
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState(order.paymentStatus);
  const [tracking, setTracking] = useState(order.trackingNumber || "");
  const [carrier, setCarrier] = useState(order.carrier || "");
  const [busy, setBusy] = useState(false);

  async function patch(body, ok) {
    setBusy(true);
    try { await api(`/api/admin/orders/${order._id}`, { method: "PATCH", body }); toast(ok); setStatus(""); setNote(""); router.refresh(); } catch (e) { toast(e.message, "error"); } finally { setBusy(false); }
  }
  const options = NEXT[order.status];
  const sel = "input !min-h-11 !bg-white";
  return (
    <div className="space-y-6">
      <section className="admin-card space-y-4 p-5">
        <h2 className="text-2xl">Order status</h2>
        <p>Current: <Badge value={order.status} /></p>
        {options.length === 0 ? <p className="text-sm text-taupe">This order is final and can no longer change.</p> : (
          <>
            <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="New status"><option value="">Change status to…</option>{options.map((o) => <option key={o} value={o}>{o[0].toUpperCase() + o.slice(1)}</option>)}</select>
            <input className={sel} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} aria-label="Status note" />
            <button className={`btn w-full !min-h-11 ${status === "cancelled" ? "btn-outline" : "btn-primary"}`} disabled={!status || busy} onClick={() => { if ((status === "cancelled" || status === "returned") && !confirm(`Mark as ${status}? Stock will be restored.`)) return; patch({ status, note }, `Order marked ${status}`); }}>{busy ? <Spinner /> : "Update status"}</button>
          </>
        )}
      </section>
      <section className="admin-card space-y-4 p-5">
        <h2 className="text-2xl">Payment</h2>
        <select className={sel} value={payment} onChange={(e) => setPayment(e.target.value)} aria-label="Payment status">{["unpaid", "paid", "refunded", "failed"].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}</select>
        <button className="btn btn-outline w-full !min-h-11" disabled={busy || payment === order.paymentStatus} onClick={() => patch({ paymentStatus: payment }, "Payment status updated")}>Save payment status</button>
      </section>
      <section className="admin-card space-y-4 p-5">
        <h2 className="text-2xl">Tracking</h2>
        <input className={sel} placeholder="Carrier (e.g. TCS, Leopards)" value={carrier} onChange={(e) => setCarrier(e.target.value)} maxLength={60} aria-label="Carrier" />
        <input className={sel} placeholder="Tracking number" value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={80} aria-label="Tracking number" />
        <button className="btn btn-outline w-full !min-h-11" disabled={busy} onClick={() => patch({ trackingNumber: tracking, carrier }, "Tracking saved")}>Save tracking</button>
      </section>
    </div>
  );
}
