"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { api } from "@/lib/client-api";
import { ConfirmButton, Empty, Loading, PageHeader } from "./ui";
import { useToast } from "./AdminShell";
import { formatDate } from "@/lib/utils";

export default function SubscribersTable() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const load = useCallback(async () => { try { setItems((await api("/api/admin/subscribers")).items); } catch (e) { toast(e.message, "error"); setItems([]); } }, [toast]);
  useEffect(() => { load(); }, [load]);
  function exportCsv() {
    const csv = ["email,subscribed_at", ...items.map((s) => `${s.email},${s.createdAt}`)].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "subscribers.csv"; a.click(); URL.revokeObjectURL(a.href);
  }
  return (
    <>
      <PageHeader title="Subscribers" subtitle={items ? `${items.length} on the list` : ""} actions={items?.length > 0 && <button onClick={exportCsv} className="btn btn-outline !min-h-11"><Download size={16} /> Export CSV</button>} />
      <div className="admin-card overflow-x-auto">
        {!items ? <Loading /> : items.length === 0 ? <Empty>No subscribers yet.</Empty> : (
          <table className="w-full min-w-[420px]"><thead><tr><th className="admin-th">Email</th><th className="admin-th">Joined</th><th className="admin-th" /></tr></thead>
            <tbody>{items.map((s) => <tr key={s._id}><td className="admin-td">{s.email}</td><td className="admin-td">{formatDate(s.createdAt)}</td><td className="admin-td text-right"><ConfirmButton onConfirm={async () => { await api(`/api/admin/subscribers/${s._id}`, { method: "DELETE" }); toast("Subscriber removed"); load(); }} className="text-danger"><Trash2 size={16} aria-label={`Remove ${s.email}`} /></ConfirmButton></td></tr>)}</tbody></table>
        )}
      </div>
    </>
  );
}
