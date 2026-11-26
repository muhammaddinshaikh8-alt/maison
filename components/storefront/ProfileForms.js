"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStore } from "./StoreProvider";
import { Spinner } from "@/components/ui/Primitives";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  phone: z.string().trim().regex(/^$|^[+\d][\d\s\-()]{6,29}$/, "Enter a valid phone number"),
});
const pwSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "At least 8 characters").regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number"),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

function Err({ e }) { return e ? <p className="field-error" role="alert">{e.message}</p> : null; }

export function ProfileForm({ user }) {
  const { notify } = useStore();
  const router = useRouter();
  const [err, setErr] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, phone: user.phone || "" } });
  async function onSubmit(v) {
    setErr("");
    const res = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const d = await res.json();
    if (!d.success) return setErr(d.error);
    notify("Profile updated");
    router.refresh();
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-lg space-y-5">
      <div><label className="label" htmlFor="p-name">Full name</label><input id="p-name" className="input" {...register("name")} /><Err e={errors.name} /></div>
      <div><label className="label" htmlFor="p-email">Email</label><input id="p-email" className="input opacity-60" value={user.email} disabled readOnly /></div>
      <div><label className="label" htmlFor="p-phone">Phone</label><input id="p-phone" type="tel" className="input" {...register("phone")} /><Err e={errors.phone} /></div>
      {err && <p className="field-error">{err}</p>}
      <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Save changes"}</button>
    </form>
  );
}

export function PasswordForm() {
  const { notify } = useStore();
  const [err, setErr] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(pwSchema) });
  async function onSubmit(v) {
    setErr("");
    const res = await fetch("/api/account/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: v.currentPassword, newPassword: v.newPassword }) });
    const d = await res.json();
    if (!d.success) return setErr(d.error);
    notify("Password updated");
    reset();
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-lg space-y-5">
      <div><label className="label" htmlFor="pw-cur">Current password</label><input id="pw-cur" type="password" autoComplete="current-password" className="input" {...register("currentPassword")} /><Err e={errors.currentPassword} /></div>
      <div><label className="label" htmlFor="pw-new">New password</label><input id="pw-new" type="password" autoComplete="new-password" className="input" {...register("newPassword")} /><Err e={errors.newPassword} /></div>
      <div><label className="label" htmlFor="pw-conf">Confirm new password</label><input id="pw-conf" type="password" autoComplete="new-password" className="input" {...register("confirm")} /><Err e={errors.confirm} /></div>
      {err && <p className="field-error">{err}</p>}
      <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Change password"}</button>
    </form>
  );
}
