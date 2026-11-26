"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "@/lib/client-api";
import { ConfirmButton, Empty, Loading, PageHeader } from "./ui";
import { useToast } from "./AdminShell";
import { formatDate } from "@/lib/utils";

export default function MessagesList() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const load = useCallback(async () => { try { setItems((await api("/api/admin/messages")).items); } catch (e) { toast(e.message, "error"); setItems([]); } }, [toast]);
  useEffect(() => { load(); }, [load]);
  const markRead = async (m) => { if (!m.isRead) { await api(`/api/admin/messages/${m._id}`, { method: "PATCH" }); load(); } };
  return (
    <>
      <PageHeader title="Messages" subtitle="Enquiries from the contact form." />
      {!items ? <Loading /> : items.length === 0 ? <div className="admin-card"><Empty>No messages yet.</Empty></div> : (
        <ul className="space-y-3">{items.map((m) => (
          <li key={m._id} className={`admin-card p-5 ${m.isRead ? "" : "border-champagne"}`} onClick={() => markRead(m)}>
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-medium">{m.name} {!m.isRead && <span className="ml-2 rounded-full bg-champagne/30 px-2 py-0.5 text-xs">New</span>}</p><a href={`mailto:${m.email}`} className="text-sm text-taupe underline-offset-4 hover:underline">{m.email}</a></div>
              <div className="flex items-center gap-4 text-sm text-taupe">{formatDate(m.createdAt, { hour: "2-digit", minute: "2-digit" })}<ConfirmButton onConfirm={async () => { await api(`/api/admin/messages/${m._id}`, { method: "DELETE" }); load(); }} className="text-danger"><Trash2 size={16} aria-label="Delete message" /></ConfirmButton></div></div>
            <p className="mt-3 whitespace-pre-line text-sm">{m.message}</p>
          </li>))}</ul>
      )}
    </>
  );
}
