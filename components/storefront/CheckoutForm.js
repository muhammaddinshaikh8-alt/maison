"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingBag, Lock, Banknote, CreditCard } from "lucide-react";
import { useStore } from "./StoreProvider";
import useQuote from "@/hooks/useQuote";
import CouponBox from "./CouponBox";
import ProductImage from "@/components/ui/ProductImage";
import { Spinner, EmptyState } from "@/components/ui/Primitives";
import { formatPrice } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().regex(/^[+\d][\d\s\-()]{6,19}$/, "Enter a valid phone number"),
  line1: z.string().trim().min(5, "Enter your street address").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().max(80).optional(),
  postalCode: z.string().trim().min(3, "Enter your postal code").max(20),
  country: z.string().trim().min(2).max(80),
  paymentMethod: z.enum(["cod", "online"]),
  notes: z.string().trim().max(1000).optional(),
  saveAddress: z.boolean().optional(),
});

export default function CheckoutForm({ user, addresses = [] }) {
  const router = useRouter();
  const { items, settings, clearCart, hydrated, notify } = useStore();
  const { quote, loading } = useQuote();
  const sym = settings.currency.symbol;
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const keyRef = useRef(null);
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || defaultAddr?.phone || "",
      line1: defaultAddr?.line1 || "",
      line2: defaultAddr?.line2 || "",
      city: defaultAddr?.city || "",
      state: defaultAddr?.state || "",
      postalCode: defaultAddr?.postalCode || "",
      country: defaultAddr?.country || "Pakistan",
      paymentMethod: settings.payments.codEnabled ? "cod" : "online",
      notes: "",
      saveAddress: false,
    },
  });
  const payment = watch("paymentMethod");

  // One idempotency key per checkout attempt: resubmitting (double-click, retry, back button) can never create a second order.
  useEffect(() => {
    keyRef.current = crypto.randomUUID();
  }, []);

  function fillAddress(id) {
    const a = addresses.find((x) => x._id === id);
    if (!a) return;
    setValue("name", a.fullName);
    setValue("phone", a.phone);
    setValue("line1", a.line1);
    setValue("line2", a.line2 || "");
    setValue("city", a.city);
    setValue("state", a.state || "");
    setValue("postalCode", a.postalCode);
    setValue("country", a.country);
  }

  async function onSubmit(v) {
    if (submitting) return;
    setServerError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: v.name, email: v.email, phone: v.phone },
          shippingAddress: { fullName: v.name, phone: v.phone, line1: v.line1, line2: v.line2 || "", city: v.city, state: v.state || "", postalCode: v.postalCode, country: v.country },
          items,
          couponCode: quote?.couponCode || "",
          paymentMethod: v.paymentMethod,
          notes: v.notes || "",
          idempotencyKey: keyRef.current,
          saveAddress: !!v.saveAddress && !!user,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setServerError(data.error || "We couldn’t place your order.");
        setSubmitting(false);
        return;
      }
      clearCart();
      router.push(`/order-confirmation/${data.order.orderNumber}?e=${encodeURIComponent(data.order.email)}`);
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  if (hydrated && items.length === 0 && !submitting) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your bag is empty"
        body="Add a piece to your bag to begin checkout."
        action={<Link href="/shop" className="btn btn-primary">Continue shopping</Link>}
      />
    );
  }

  const Field = ({ name, label, type = "text", autoComplete, className = "" }) => (
    <div className={className}>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      <input id={`f-${name}`} type={type} autoComplete={autoComplete} className="input" aria-invalid={!!errors[name]} {...register(name)} />
      {errors[name] && <p className="field-error" role="alert">{errors[name].message}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
      <div className="space-y-12">
        {!user && (
          <p className="border border-beige bg-cream px-5 py-4 text-sm text-taupe">
            Checking out as a guest. <Link href="/login?next=/checkout" className="link-underline text-charcoal">Sign in</Link> to use saved addresses and track orders.
          </p>
        )}

        <section>
          <h2 className="mb-6 text-3xl">Contact</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="name" label="Full name" autoComplete="name" />
            <Field name="phone" label="Phone" type="tel" autoComplete="tel" />
            <Field name="email" label="Email" type="email" autoComplete="email" className="sm:col-span-2" />
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-3xl">Delivery address</h2>
            {addresses.length > 0 && (
              <select onChange={(e) => fillAddress(e.target.value)} defaultValue="" className="max-w-[50%] border border-beige bg-transparent px-3 py-2 text-sm" aria-label="Use a saved address">
                <option value="" disabled>Saved addresses</option>
                {addresses.map((a) => <option key={a._id} value={a._id}>{a.label} — {a.line1}</option>)}
              </select>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="line1" label="Street address" autoComplete="address-line1" className="sm:col-span-2" />
            <Field name="line2" label="Apartment, suite (optional)" autoComplete="address-line2" className="sm:col-span-2" />
            <Field name="city" label="City" autoComplete="address-level2" />
            <Field name="postalCode" label="Postal code" autoComplete="postal-code" />
            <Field name="state" label="Province / State (optional)" autoComplete="address-level1" />
            <Field name="country" label="Country" autoComplete="country-name" />
          </div>
          {user && (
            <label className="mt-5 flex items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#302820]" {...register("saveAddress")} /> Save this address to my account
            </label>
          )}
        </section>

        <section>
          <h2 className="mb-6 text-3xl">Payment</h2>
          <div className="space-y-3" role="radiogroup" aria-label="Payment method">
            {settings.payments.codEnabled && (
              <label className={`flex cursor-pointer items-start gap-4 border p-5 transition ${payment === "cod" ? "border-espresso" : "border-beige"}`}>
                <input type="radio" value="cod" className="mt-1 accent-[#302820]" {...register("paymentMethod")} />
                <Banknote size={22} strokeWidth={1.3} className="mt-0.5 shrink-0 text-champagne" />
                <span><span className="block">Cash on delivery</span><span className="text-sm text-taupe">Pay in cash when your order arrives.</span></span>
              </label>
            )}
            {settings.payments.onlineEnabled && (
              <label className={`flex cursor-pointer items-start gap-4 border p-5 transition ${payment === "online" ? "border-espresso" : "border-beige"}`}>
                <input type="radio" value="online" className="mt-1 accent-[#302820]" {...register("paymentMethod")} />
                <CreditCard size={22} strokeWidth={1.3} className="mt-0.5 shrink-0 text-champagne" />
                <span><span className="block">Pay online</span><span className="text-sm text-taupe">Secure card payment.</span></span>
              </label>
            )}
            {!settings.payments.codEnabled && !settings.payments.onlineEnabled && <p className="text-danger">No payment methods are currently enabled. Please contact us.</p>}
          </div>
        </section>

        <section>
          <label htmlFor="f-notes" className="label">Order notes (optional)</label>
          <textarea id="f-notes" rows={3} className="input" {...register("notes")} />
        </section>
      </div>

      <aside className="h-fit border border-beige bg-cream/50 p-7 lg:sticky lg:top-28">
        <h2 className="mb-6 text-3xl">Order summary</h2>
        {!quote ? (
          <div className="flex justify-center py-10">{loading && <Spinner className="text-taupe" />}</div>
        ) : (
          <>
            <ul className="divide-y divide-beige">
              {quote.lines.map((l) => (
                <li key={l.variantId} className="flex gap-4 py-4 first:pt-0">
                  <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-cream">
                    <ProductImage src={l.image} alt={l.name} sizes="64px" />
                    <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center bg-espresso px-1 text-[0.65rem] text-ivory">{l.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg leading-tight">{l.name}</p>
                    <p className="text-sm text-taupe">{l.color} · Size {l.size}</p>
                  </div>
                  <p className="text-sm">{formatPrice(l.lineTotal, sym)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-beige pt-5"><CouponBox quote={quote} /></div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-taupe">Subtotal</dt><dd>{formatPrice(quote.subtotal, sym)}</dd></div>
              {quote.discount > 0 && <div className="flex justify-between"><dt className="text-taupe">Discount ({quote.couponCode})</dt><dd>− {formatPrice(quote.discount, sym)}</dd></div>}
              <div className="flex justify-between"><dt className="text-taupe">Shipping</dt><dd>{quote.shipping === 0 ? "Free" : formatPrice(quote.shipping, sym)}</dd></div>
              {quote.tax > 0 && <div className="flex justify-between"><dt className="text-taupe">{quote.taxLabel}</dt><dd>{formatPrice(quote.tax, sym)}</dd></div>}
              <div className="flex justify-between border-t border-beige pt-4 font-serif text-3xl"><dt>Total</dt><dd>{formatPrice(quote.total, sym)}</dd></div>
            </dl>
          </>
        )}

        {serverError && <p className="mt-5 border border-danger/30 bg-danger/5 p-3 text-sm text-danger" role="alert">{serverError}</p>}

        <button type="submit" disabled={submitting || !quote || loading || (!settings.payments.codEnabled && !settings.payments.onlineEnabled)} className="btn btn-primary mt-6 w-full">
          {submitting ? <Spinner /> : <><Lock size={14} /> Place order</>}
        </button>
        <p className="mt-3 text-center text-xs text-taupe">By placing your order you agree to our <Link href="/terms" className="underline">Terms</Link>.</p>
      </aside>
    </form>
  );
}
