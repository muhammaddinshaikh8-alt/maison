"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Truck, RotateCcw, X, ChevronDown } from "lucide-react";
import { useStore } from "./StoreProvider";
import VariantPicker, { useVariantSelection } from "./VariantPicker";
import SizeChart from "./SizeChart";
import { Price, DiscountBadge, Stars } from "@/components/ui/Primitives";
import { EASE } from "@/components/ui/Motion";

const RV_KEY = "maison_recent_v1";

export default function ProductPurchase({ product, deliveryNote }) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist, settings, notify } = useStore();
  const sel = useVariantSelection(product);
  const [guide, setGuide] = useState(false);
  const soldOut = product.totalStock <= 0;
  const liked = wishlist.includes(product._id);

  // Record in "recently viewed" (kept client-side, most recent first).
  useEffect(() => {
    try {
      const cur = JSON.parse(localStorage.getItem(RV_KEY) || "[]").filter((id) => id !== product._id);
      localStorage.setItem(RV_KEY, JSON.stringify([product._id, ...cur].slice(0, 12)));
    } catch {
      /* storage unavailable */
    }
  }, [product._id]);

  function requireVariant() {
    if (!sel.variant) {
      notify("Please choose a size", "error");
      return false;
    }
    if (sel.variant.stock <= 0) {
      notify("That size is out of stock", "error");
      return false;
    }
    return true;
  }
  const add = () => requireVariant() && addToCart(product._id, sel.variant._id, sel.quantity);
  const buyNow = () => {
    if (!requireVariant()) return;
    addToCart(product._id, sel.variant._id, sel.quantity, { open: false });
    router.push("/checkout");
  };

  return (
    <div>
      <p className="eyebrow">{product.category?.name}</p>
      <h1 className="mt-3 text-4xl md:text-5xl">{product.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Price price={product.price} salePrice={product.salePrice} symbol={settings.currency.symbol} className="text-xl" />
        <DiscountBadge price={product.price} salePrice={product.salePrice} />
      </div>
      {product.ratingCount > 0 && (
        <a href="#reviews" className="mt-3 inline-flex items-center gap-2">
          <Stars value={product.ratingAvg} />
          <span className="text-sm text-taupe">{product.ratingAvg.toFixed(1)} · {product.ratingCount} {product.ratingCount === 1 ? "review" : "reviews"}</span>
        </a>
      )}

      <p className="mt-6 whitespace-pre-line text-taupe">{product.description}</p>

      <div className="mt-8 border-t border-beige pt-8">
        {soldOut ? (
          <p className="border border-beige p-5 text-center text-taupe">This piece is currently sold out.</p>
        ) : (
          <VariantPicker sel={sel} onSizeGuide={() => setGuide(true)} />
        )}
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="grid gap-3">
          <button className="btn btn-primary w-full" disabled={soldOut} onClick={add}>
            {soldOut ? "Sold out" : "Add to bag"}
          </button>
          <button className="btn btn-outline w-full" disabled={soldOut} onClick={buyNow}>
            Buy now
          </button>
        </div>
        <button
          onClick={() => toggleWishlist(product._id)}
          aria-pressed={liked}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="flex h-12 w-full items-center justify-center border border-espresso sm:h-auto sm:w-14"
        >
          <Heart size={20} strokeWidth={1.4} className={liked ? "fill-espresso" : ""} />
        </button>
      </div>

      <div className="mt-10 space-y-3 text-sm">
        <div className="flex gap-3"><Truck size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-champagne" /><p className="text-taupe">{deliveryNote}</p></div>
        <div className="flex gap-3"><RotateCcw size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-champagne" /><p className="text-taupe">Easy returns & exchanges within 14 days.</p></div>
      </div>

      <div className="mt-10 border-t border-beige">
        <Accordion title="Specifications" defaultOpen>
          {product.specifications?.length ? (
            <dl className="grid grid-cols-[130px_1fr] gap-x-4 gap-y-2 text-sm">
              {product.specifications.map((s, i) => (
                <div key={i} className="contents"><dt className="text-taupe">{s.label}</dt><dd>{s.value}</dd></div>
              ))}
              <dt className="text-taupe">SKU</dt><dd>{product.sku}</dd>
            </dl>
          ) : (
            <p className="text-sm text-taupe">SKU: {product.sku}</p>
          )}
        </Accordion>
        <Accordion title="Return policy"><p className="text-sm text-taupe">{settings.returnPolicy}</p></Accordion>
      </div>

      <AnimatePresence>
        {guide && (
          <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-espresso/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setGuide(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label="Size guide" className="relative w-full max-w-lg bg-ivory p-8" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.45, ease: EASE }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setGuide(false)} aria-label="Close size guide" className="absolute right-3 top-3 p-2"><X size={20} strokeWidth={1.4} /></button>
              <h2 className="mb-6 text-3xl">Size guide</h2>
              <SizeChart />
              <p className="text-sm text-taupe">Measure heel to longest toe. Between sizes? Size up for slides and open styles.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-beige">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between py-5 text-left text-xs uppercase tracking-[0.18em]">
        {title}
        <ChevronDown size={16} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
            <div className="pb-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
