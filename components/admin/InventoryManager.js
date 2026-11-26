"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { Badge, Empty, Loading, Modal, PageHeader, Field } from "./ui";
import { useToast } from "./AdminShell";
import { Spinner } from "@/components/ui/Primitives";
import { formatDate } from "@/lib/utils";

export default function InventoryManager() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("attention");
  const [q, setQ] = useState("");
  const [adj, setAdj] = useState(null);
  const [change, setChange] = useState(""), [reason, setReason] = useState(""), [saving, setSaving] = useState(false);

  const load = useCallback(async () => { try { setData(await api("/api/admin/inventory")); } catch (e) { toast(e.message, "error"); setData({ rows: [], history: [] }); } }, [toast]);
  useEffect(() => { load(); }, [load]);

  async function save(e) {
    e.preventDefault(); setSaving(true);
    try {
      const n = parseInt(change, 10);
      await api("/api/admin/inventory", { method: "POST", body: { productId: adj.productId, variantId: adj.variantId, change: n, type: n > 0 ? "restock" : "adjustment", reason } });
      toast("Stock updated"); setAdj(null); setChange(""); setReason(""); load();
    } catch (err) { toast(err.message, "error"); } finally { setSaving(false); }
  }

  const rows = (data?.rows || []).filter((r) => (tab === "attention" ? r.level !== "ok" : true) && (!q || `${r.name} ${r.sku}`.toLowerCase().includes(q.toLowerCase())));
  const out = data?.rows.filter((r) => r.level === "out").length || 0, low = data?.rows.filter((r) => r.level === "low").length || 0;
  return (
    <>
      <PageHeader title="Inventory" subtitle={data ? `${out} out of stock · ${low} running low` : ""} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        {[["attention", "Needs attention"], ["all", "All variants"], ["history", "Adjustment history"]].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full border px-4 py-1.5 text-sm ${tab === k ? "border-espresso bg-espresso text-ivory" : "border-beige bg-white"}`}>{l}</button>)}
        {tab !== "history" && <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or SKU" className="ml-auto rounded border border-beige bg-white px-3 py-2 text-sm" aria-label="Filter inventory" />}
      </div>
      <div className="admin-card overflow-x-auto">
        {!data ? <Loading /> : tab === "history" ? (
          data.history.length === 0 ? <Empty>No stock movements yet.</Empty> : (
            <table className="w-full min-w-[720px]"><thead><tr><th className="admin-th">When</th><th className="admin-th">Product</th><th className="admin-th">Type</th><th className="admin-th">Change</th><th className="admin-th">Stock after</th><th className="admin-th">Reason</th></tr></thead>
              <tbody>{data.history.map((h) => <tr key={h._id}><td className="admin-td whitespace-nowrap">{formatDate(h.createdAt, { hour: "2-digit", minute: "2-digit" })}</td><td className="admin-td">{h.product?.name || "Deleted product"}<div className="text-xs text-taupe">{h.color} · {h.size}</div></td><td className="admin-td capitalize">{h.type}</td><td className={`admin-td font-medium ${h.change > 0 ? "text-success" : "text-danger"}`}>{h.change > 0 ? `+${h.change}` : h.change}</td><td className="admin-td">{h.stockAfter}</td><td className="admin-td text-taupe">{h.reason}{h.by?.name && ` · ${h.by.name}`}</td></tr>)}</tbody></table>
          )
        ) : rows.length === 0 ? <Empty>{tab === "attention" ? "Nothing needs attention — all variants are well stocked." : "No variants found."}</Empty> : (
          <table className="w-full min-w-[640px]"><thead><tr><th className="admin-th">Product</th><th className="admin-th">Variant</th><th className="admin-th">Stock</th><th className="admin-th">Level</th><th className="admin-th" /></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.variantId}><td className="admin-td"><div className="font-medium">{r.name}</div><div className="text-xs text-taupe">{r.sku}</div></td><td className="admin-td">{r.color} · Size {r.size}</td><td className="admin-td">{r.stock}</td><td className="admin-td"><Badge value={r.level} label={r.level === "ok" ? "In stock" : r.level === "low" ? "Low stock" : "Out of stock"} /></td><td className="admin-td text-right"><button onClick={() => setAdj(r)} className="link-underline text-xs uppercase tracking-[0.14em]">Adjust</button></td></tr>)}</tbody></table>
        )}
      </div>
      <Modal open={!!adj} onClose={() => setAdj(null)} title="Adjust stock">
        {adj && <form onSubmit={save} className="space-y-5"><p><strong className="font-medium">{adj.name}</strong><br /><span className="text-sm text-taupe">{adj.color} · Size {adj.size} · currently {adj.stock}</span></p>
          <Field label="Change (+ to add, − to remove)"><input type="number" required value={change} onChange={(e) => setChange(e.target.value)} className="input !bg-white" placeholder="e.g. 12 or -2" /></Field>
          <Field label="Reason"><input value={reason} onChange={(e) => setReason(e.target.value)} className="input !bg-white" maxLength={300} placeholder="Restock, damaged, recount…" /></Field>
          <button className="btn btn-primary" disabled={saving || !change || parseInt(change, 10) === 0}>{saving ? <Spinner /> : "Save adjustment"}</button></form>}
      </Modal>
    </>
  );
}
