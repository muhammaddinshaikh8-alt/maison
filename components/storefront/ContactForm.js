"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStore } from "./StoreProvider";
import { Spinner } from "@/components/ui/Primitives";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export default function ContactForm() {
  const { notify } = useStore();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setSent(true);
      reset();
    } catch (e) {
      notify(e.message || "Could not send message", "error");
    }
  }

  if (sent) return <div className="border border-beige p-10 text-center"><h3 className="text-3xl">Thank you</h3><p className="mt-3 text-taupe">Your message is on its way. We usually reply within one business day.</p></div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div>
        <label className="label" htmlFor="c-name">Name</label>
        <input id="c-name" className="input" {...register("name")} />
        {errors.name && <p className="field-error">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label" htmlFor="c-email">Email</label>
        <input id="c-email" type="email" className="input" {...register("email")} />
        {errors.email && <p className="field-error">{errors.email.message}</p>}
      </div>
      <div>
        <label className="label" htmlFor="c-msg">Message</label>
        <textarea id="c-msg" rows={6} className="input" {...register("message")} />
        {errors.message && <p className="field-error">{errors.message.message}</p>}
      </div>
      <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Send message"}</button>
    </form>
  );
}
