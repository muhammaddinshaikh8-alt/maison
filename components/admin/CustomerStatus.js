"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { Badge } from "./ui";
import { useToast } from "./AdminShell";

export default function CustomerStatus({ id, status }) {
  const router = useRouter(), toast = useToast(), [busy, setBusy] = useState(false);
  const next = status === "active" ? "suspended" : "active";
  async function toggle() {
    if (next === "suspended" && !confirm("Suspend this customer? They will be unable to sign in.")) return;
    setBusy(true);
    try { await api(`/api/admin/customers/${id}`, { method: "PATCH", body: { status: next } }); toast(`Account ${next}`); router.refresh(); } catch (e) { toast(e.message, "error"); } finally { setBusy(false); }
  }
  return <div className="flex items-center gap-3"><Badge value={status} /><button onClick={toggle} disabled={busy} className="btn btn-outline !min-h-10">{next === "suspended" ? "Suspend account" : "Reactivate account"}</button></div>;
}
