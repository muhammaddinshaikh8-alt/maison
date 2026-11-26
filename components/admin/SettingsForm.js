"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import ImageUploader from "./ImageUploader";
import { Field, PageHeader, Toggle } from "./ui";
import { useToast } from "./AdminShell";
import { Spinner } from "@/components/ui/Primitives";

export default function SettingsForm({ initial }) {
  const router = useRouter(), toast = useToast();
  const [s, setS] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const upd = (path, v) => setS((p) => { const n = structuredClone(p); const k = path.split("."); let o = n; k.slice(0, -1).forEach((x) => (o = o[x])); o[k.at(-1)] = v; return n; });
  const text = (path, props = {}) => <input className="input !min-h-11 !bg-white" value={path.split(".").reduce((o, k) => o?.[k], s) ?? ""} onChange={(e) => upd(path, e.target.value)} {...props} />;

  async function save(e) {
    e.preventDefault(); setSaving(true); setErrors({});
    try {
      const body = { ...s, shipping: { flatRate: Number(s.shipping.flatRate), freeThreshold: Number(s.shipping.freeThreshold) }, tax: { ...s.tax, rate: Number(s.tax.rate) } };
      delete body._id; delete body.__v; delete body.createdAt; delete body.updatedAt; delete body.key;
      await api("/api/admin/settings", { method: "PUT", body });
      toast("Settings saved"); router.refresh();
    } catch (err) { setErrors(err.fields || {}); toast(err.message, "error"); } finally { setSaving(false); }
  }
  const Section = ({ title, children }) => <section className="admin-card space-y-5 p-6"><h2 className="text-2xl">{title}</h2><div className="grid gap-5 sm:grid-cols-2">{children}</div></section>;
  return (
    <form onSubmit={save} noValidate>
      <PageHeader title="Settings" actions={<button className="btn btn-primary !min-h-11" disabled={saving}>{saving ? <Spinner /> : "Save settings"}</button>} />
      <div className="mx-auto max-w-4xl space-y-6">
        <Section title="Store">
          <Field label="Store name" error={errors.storeName}>{text("storeName")}</Field>
          <Field label="Tagline">{text("tagline")}</Field>
          <div className="sm:col-span-2"><Field label="Announcement bar" hint="Shown above the navigation. Leave blank to hide.">{text("announcement")}</Field></div>
          <div className="sm:col-span-2"><p className="label">Logo</p><ImageUploader value={s.logo} onChange={(v) => upd("logo", v)} multiple={false} folder="brand" /></div>
        </Section>
        <Section title="Contact">
          <Field label="Email" error={errors["contact.email"]}>{text("contact.email", { type: "email" })}</Field>
          <Field label="Phone">{text("contact.phone")}</Field>
          <div className="sm:col-span-2"><Field label="Address">{text("contact.address")}</Field></div>
        </Section>
        <Section title="Social media">
          {["instagram", "facebook", "tiktok", "pinterest"].map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>{text(`social.${k}`, { placeholder: "https://" })}</Field>)}
        </Section>
        <Section title="Currency, shipping & tax">
          <Field label="Currency code">{text("currency.code")}</Field>
          <Field label="Currency symbol">{text("currency.symbol")}</Field>
          <Field label="Flat shipping charge">{text("shipping.flatRate", { type: "number", min: 0 })}</Field>
          <Field label="Free shipping threshold" hint="Set 0 to disable free shipping.">{text("shipping.freeThreshold", { type: "number", min: 0 })}</Field>
          <div className="sm:col-span-2"><Toggle checked={s.tax.enabled} onChange={(v) => upd("tax.enabled", v)} label="Charge tax" /></div>
          {s.tax.enabled && <><Field label="Tax rate (%)">{text("tax.rate", { type: "number", min: 0, max: 100, step: "any" })}</Field><Field label="Tax label">{text("tax.label")}</Field></>}
        </Section>
        <Section title="Payments">
          <Toggle checked={s.payments.codEnabled} onChange={(v) => upd("payments.codEnabled", v)} label="Cash on delivery" />
          <Toggle checked={s.payments.onlineEnabled} onChange={(v) => upd("payments.onlineEnabled", v)} label="Online payment" />
          <p className="text-sm text-taupe sm:col-span-2">Online payment needs a payment-provider integration and API keys (see README). Keep it off until configured — customers can only use enabled methods.</p>
        </Section>
        <Section title="Return policy"><div className="sm:col-span-2"><textarea rows={5} className="input !bg-white" value={s.returnPolicy} onChange={(e) => upd("returnPolicy", e.target.value)} aria-label="Return policy" /></div></Section>
      </div>
    </form>
  );
}
