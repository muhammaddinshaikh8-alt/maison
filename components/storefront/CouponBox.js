"use client";

import { useState } from "react";
import { Tag, X } from "lucide-react";
import { useStore } from "./StoreProvider";

// Applies a coupon code. Validity is decided by the server quote – we only submit the code.
export default function CouponBox({ quote }) {
  const { couponCode, setCouponCode } = useStore();
  const [value, setValue] = useState("");
  const applied = quote?.couponCode;

  if (applied) {
    return (
      <div className="flex items-center justify-between border border-beige bg-cream px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-2"><Tag size={14} className="text-champagne" /> <strong className="font-medium tracking-wider">{applied}</strong> applied</span>
        <button onClick={() => setCouponCode("")} aria-label="Remove coupon" className="text-taupe hover:text-charcoal"><X size={16} /></button>
      </div>
    );
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) setCouponCode(value.trim().toUpperCase());
        }}
        className="flex gap-2"
      >
        <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" className="input !min-h-11 uppercase placeholder:normal-case" maxLength={40} />
        <button className="btn btn-outline !min-h-11 !px-5">Apply</button>
      </form>
      {quote?.couponError && couponCode && <p className="field-error" role="alert">{quote.couponError}</p>}
    </div>
  );
}
