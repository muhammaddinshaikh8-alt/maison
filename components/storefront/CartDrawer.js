"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useStore } from "./StoreProvider";
import useQuote from "@/hooks/useQuote";
import CouponBox from "./CouponBox";
import ProductImage from "@/components/ui/ProductImage";
import { Spinner, EmptyState } from "@/components/ui/Primitives";
import { EASE } from "@/components/ui/Motion";
import { formatPrice } from "@/lib/utils";

export default function CartDrawer() {
  const { cartOpen, setCartOpen, items, updateQuantity, removeFromCart, settings } = useStore();
  const { quote, loading } = useQuote({ enabled: cartOpen });
  const sym = settings.currency.symbol;

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setCartOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setCartOpen]);

  const lines = quote?.lines || [];
  const freeLeft = quote?.freeShippingRemaining || 0;
  const threshold = settings.shipping.freeThreshold;
  const progress = threshold > 0 && quote ? Math.min(100, ((quote.subtotal - quote.discount) / threshold) * 100) : 0;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="fixed inset-0 z-[80] bg-espresso/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} onClick={() => setCartOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col bg-ivory"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div className="flex items-center justify-between border-b border-beige px-6 py-5">
              <h2 className="text-3xl">Your bag{items.length > 0 && <span className="ml-2 text-lg text-taupe">({items.reduce((n, i) => n + i.quantity, 0)})</span>}</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close bag" className="p-1"><X size={22} strokeWidth={1.4} /></button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 items-center justify-center">
                <EmptyState
                  icon={ShoppingBag}
                  title="Your bag is empty"
                  body="Discover handcrafted pieces made to be loved."
                  action={<Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-primary">Start shopping</Link>}
                />
              </div>
            ) : (
              <>
                {threshold > 0 && quote && (
                  <div className="border-b border-beige px-6 py-4">
                    <p className="text-sm">{freeLeft > 0 ? <>You’re <strong className="font-medium">{formatPrice(freeLeft, sym)}</strong> away from free shipping</> : "You’ve unlocked free shipping"}</p>
                    <div className="mt-2 h-px w-full bg-beige"><div className="h-px bg-espresso transition-all duration-700" style={{ width: `${progress}%` }} /></div>
                  </div>
                )}

                <ul className="flex-1 divide-y divide-beige overflow-y-auto px-6" aria-busy={loading}>
                  {!quote && loading && <li className="flex justify-center py-16"><Spinner className="text-taupe" /></li>}
                  {lines.map((l) => (
                    <li key={l.variantId} className="flex gap-4 py-5">
                      <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-cream">
                        <ProductImage src={l.image} alt={l.name} sizes="96px" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex justify-between gap-3">
                          <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="font-serif text-xl leading-tight">{l.name}</Link>
                          <button onClick={() => removeFromCart(l.variantId)} aria-label={`Remove ${l.name}`} className="self-start text-taupe hover:text-charcoal"><X size={16} /></button>
                        </div>
                        <p className="mt-1 text-sm text-taupe">{l.color} · Size {l.size}</p>
                        <div className="mt-auto flex items-center justify-between pt-3">
                          <div className="inline-flex items-center border border-beige">
                            <button aria-label="Decrease quantity" onClick={() => updateQuantity(l.variantId, l.quantity - 1)} className="flex h-9 w-9 items-center justify-center"><Minus size={13} /></button>
                            <span className="w-8 text-center text-sm tabular-nums">{l.quantity}</span>
                            <button aria-label="Increase quantity" disabled={l.quantity >= l.maxQuantity} onClick={() => updateQuantity(l.variantId, l.quantity + 1)} className="flex h-9 w-9 items-center justify-center disabled:opacity-30"><Plus size={13} /></button>
                          </div>
                          <p className="text-sm">{formatPrice(l.lineTotal, sym)}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {quote && (
                  <div className="space-y-4 border-t border-beige px-6 py-5">
                    <CouponBox quote={quote} />
                    <dl className="space-y-1.5 text-sm">
                      <Row label="Subtotal" value={formatPrice(quote.subtotal, sym)} />
                      {quote.discount > 0 && <Row label={`Discount (${quote.couponCode})`} value={`− ${formatPrice(quote.discount, sym)}`} />}
                      <Row label="Shipping" value={quote.shipping === 0 ? "Free" : formatPrice(quote.shipping, sym)} />
                      {quote.tax > 0 && <Row label={quote.taxLabel} value={formatPrice(quote.tax, sym)} />}
                      <div className="flex justify-between border-t border-beige pt-3 font-serif text-2xl"><dt>Total</dt><dd>{formatPrice(quote.total, sym)}</dd></div>
                    </dl>
                    <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-primary w-full">Checkout</Link>
                    <p className="text-center text-xs text-taupe">Taxes and final shipping confirmed at checkout.</p>
                  </div>
                )}
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({ label, value }) {
  return <div className="flex justify-between"><dt className="text-taupe">{label}</dt><dd>{value}</dd></div>;
}
