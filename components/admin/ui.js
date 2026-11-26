"use client";

import { useEffect } from "react";
import { X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "./AdminShell";

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-4xl md:text-5xl">{title}</h1>{subtitle && <p className="mt-1 text-taupe">{subtitle}</p>}</div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-espresso/50 p-4 md:p-10" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()} className={`relative w-full ${wide ? "max-w-3xl" : "max-w-xl"} rounded-md bg-ivory p-6 md:p-8`}>
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 p-1"><X size={20} /></button>
        <h2 className="mb-6 text-3xl">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Pager({ page, pages, onPage }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-end gap-3 text-sm">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="border border-beige p-2 disabled:opacity-30" aria-label="Previous page"><ChevronLeft size={16} /></button>
      <span className="text-taupe">Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => onPage(page + 1)} className="border border-beige p-2 disabled:opacity-30" aria-label="Next page"><ChevronRight size={16} /></button>
    </div>
  );
}

export function Loading() { return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-taupe" /></div>; }
export function Empty({ children }) { return <p className="px-4 py-14 text-center text-taupe">{children}</p>; }

const TONES = { delivered: "bg-success/10 text-success", paid: "bg-success/10 text-success", published: "bg-success/10 text-success", active: "bg-success/10 text-success", ok: "bg-success/10 text-success",
  cancelled: "bg-danger/10 text-danger", returned: "bg-danger/10 text-danger", failed: "bg-danger/10 text-danger", out: "bg-danger/10 text-danger", suspended: "bg-danger/10 text-danger", refunded: "bg-danger/10 text-danger",
  pending: "bg-champagne/25 text-espresso-soft", unpaid: "bg-champagne/25 text-espresso-soft", low: "bg-champagne/25 text-espresso-soft", draft: "bg-beige text-taupe", inactive: "bg-beige text-taupe" };
export function Badge({ value, label }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs capitalize ${TONES[value] || "bg-cream text-espresso-soft"}`}>{label || value}</span>;
}

export function Field({ label, error, children, hint }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-taupe">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-espresso" : "bg-beige"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

export function ConfirmButton({ onConfirm, children, message = "Are you sure? This cannot be undone.", className = "" }) {
  const toast = useToast();
  return <button type="button" className={className} onClick={async () => { if (confirm(message)) { try { await onConfirm(); } catch (e) { toast(e.message, "error"); } } }}>{children}</button>;
}
