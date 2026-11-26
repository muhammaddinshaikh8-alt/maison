"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/storefront/StoreProvider";

// Fetches an authoritative, server-computed quote for the current cart + coupon.
// Reconciles the local cart when the server reports removed / adjusted items.
export default function useQuote({ enabled = true } = {}) {
  const { items, couponCode, setCouponCode, updateQuantity, removeFromCart, notify, hydrated } = useStore();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const lastCoupon = useRef(couponCode);

  const key = JSON.stringify(items);

  useEffect(() => {
    if (!enabled || !hydrated) return;
    if (items.length === 0) {
      setQuote(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, couponCode }),
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error || "Could not load your bag.");
        const q = data.quote;
        setQuote(q);
        // Reconcile local cart with server truth.
        let changed = false;
        for (const issue of q.issues) {
          changed = true;
          if (issue.type === "removed") removeFromCart(issue.variantId);
          if (issue.type === "adjusted") {
            const line = q.lines.find((l) => l.variantId === issue.variantId);
            if (line) updateQuantity(issue.variantId, line.quantity);
          }
          notify(issue.message, "error");
        }
        // An invalid saved coupon is cleared so it can't block checkout.
        if (couponCode && q.couponError && lastCoupon.current === couponCode && !changed) {
          setCouponCode("");
        }
        lastCoupon.current = couponCode;
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, couponCode, enabled, hydrated, tick]);

  return { quote, loading, error, refresh: () => setTick((t) => t + 1) };
}
