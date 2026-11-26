"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MapPin } from "lucide-react";
import { useStore } from "./StoreProvider";
import { Spinner, EmptyState } from "@/components/ui/Primitives";

const schema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2, "Enter the recipient's name"),
  phone: z.string().trim().regex(/^[+\d][\d\s\-()]{6,19}$/, "Enter a valid phone number"),
  line1: z.string().trim().min(5, "Enter your street address"),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().trim().optional(),
  postalCode: z.string().trim().min(3, "Enter your postal code"),
  country: z.string().trim().min(2),
  isDefault: z.boolean().optional(),
});
const EMPTY = { label: "Home", fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "Pakistan", isDefault: false };

export default function AddressManager({ addresses }) {
  const router = useRouter();
  const { notify } = useStore();
  const [editing, setEditing] = useState(null); // null | "new" | address
  const [err, setErr] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });

  function open(a) {
    setErr("");
    reset(a === "new" ? EMPTY : { ...EMPTY, ...a });
    setEditing(a);
  }
  async function onSubmit(v) {
    setErr("");
    const isNew = editing === "new";
    const res = await fetch(isNew ? "/api/account/addresses" : `/api/account/addresses/${editing._id}`, { method: isNew ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const d = await res.json();
    if (!d.success) return setErr(d.error);
    notify(isNew ? "Address added" : "Address updated");
    setEditing(null);
    router.refresh();
  }
  async function remove(id) {
    if (!confirm("Delete this address?")) return;
    const res = await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    const d = await res.json();
    if (!d.success) return notify(d.error, "error");
    notify("Address deleted");
    router.refresh();
  }
  const F = ({ name, label, span }) => (
    <div className={span ? "sm:col-span-2" : ""}>
      <label className="label" htmlFor={`ad-${name}`}>{label}</label>
      <input id={`ad-${name}`} className="input" {...register(name)} />
      {errors[name] && <p className="field-error" role="alert">{errors[name].message}</p>}
    </div>
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><h2 className="text-3xl">Saved addresses</h2>{!editing && <button onClick={() => open("new")} className="btn btn-outline !min-h-10">Add address</button>}</div>

      {editing ? (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 border border-beige p-6 sm:grid-cols-2">
          <F name="label" label="Label (e.g. Home)" span />
          <F name="fullName" label="Full name" />
          <F name="phone" label="Phone" />
          <F name="line1" label="Street address" span />
          <F name="line2" label="Apartment, suite (optional)" span />
          <F name="city" label="City" />
          <F name="postalCode" label="Postal code" />
          <F name="state" label="Province / State" />
          <F name="country" label="Country" />
          <label className="flex items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-[#302820]" {...register("isDefault")} /> Set as default address</label>
          {err && <p className="field-error sm:col-span-2">{err}</p>}
          <div className="flex gap-3 sm:col-span-2">
            <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Save address"}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      ) : addresses.length === 0 ? (
        <EmptyState icon={MapPin} title="No saved addresses" body="Save an address for faster checkout." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a._id} className="border border-beige p-5">
              <p className="mb-2 flex items-center gap-2 font-medium">{a.label}{a.isDefault && <span className="bg-cream px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-taupe">Default</span>}</p>
              <address className="text-sm not-italic text-taupe">{a.fullName}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city} {a.postalCode}<br />{a.country}<br />{a.phone}</address>
              <div className="mt-4 flex gap-5 text-xs uppercase tracking-[0.14em]">
                <button onClick={() => open(a)} className="link-underline">Edit</button>
                <button onClick={() => remove(a._id)} className="link-underline text-danger">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
