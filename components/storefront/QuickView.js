"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useStore } from "./StoreProvider";
import VariantPicker, { useVariantSelection } from "./VariantPicker";
import ProductImage from "@/components/ui/ProductImage";
import { Price, Spinner } from "@/components/ui/Primitives";
import { EASE } from "@/components/ui/Motion";

export default function QuickView({ card, onClose }) {
  return (
    <AnimatePresence>
      {card && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-espresso/50 p-0 md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${card.name}`}
            className="relative max-h-[92svh] w-full max-w-4xl overflow-y-auto bg-ivory"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.5, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} aria-label="Close quick view" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-ivory/90">
              <X size={20} strokeWidth={1.4} />
            </button>
            <QuickViewBody card={card} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function QuickViewBody({ card, onClose }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    let alive = true;
    fetch(`/api/products/${card.slug}`)
      .then((r) => r.json())
      .then((d) => (d.success ? alive && setProduct(d.product) : Promise.reject(new Error(d.error))))
      .catch((e) => alive && setError(e.message || "Could not load product."));
    return () => {
      alive = false;
    };
  }, [card.slug]);

  if (error) return <p className="p-12 text-center text-danger">{error}</p>;
  if (!product)
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="text-taupe" />
      </div>
    );
  return <Loaded product={product} onClose={onClose} />;
}

function Loaded({ product, onClose }) {
  const { addToCart, settings, notify } = useStore();
  const sel = useVariantSelection(product);
  const soldOut = product.totalStock <= 0;

  function add() {
    if (!sel.variant) return notify("Please choose a size", "error");
    addToCart(product._id, sel.variant._id, sel.quantity);
    onClose();
  }

  return (
    <div className="grid md:grid-cols-2">
      <div className="relative aspect-[4/5] bg-cream md:aspect-auto md:min-h-[520px]">
        <ProductImage src={product.images?.[0]?.url} alt={product.name} sizes="(min-width:768px) 450px, 100vw" />
      </div>
      <div className="p-6 md:p-10">
        <p className="eyebrow">{product.category?.name}</p>
        <h2 className="mt-3 text-4xl">{product.name}</h2>
        <Price price={product.price} salePrice={product.salePrice} symbol={settings.currency.symbol} className="mt-3 text-lg" />
        <p className="mt-5 line-clamp-3 text-taupe">{product.description}</p>
        <div className="mt-8">
          {soldOut ? <p className="text-taupe">This piece is currently sold out.</p> : <VariantPicker sel={sel} />}
        </div>
        <div className="mt-8 flex flex-col gap-3">
          <button className="btn btn-primary w-full" disabled={soldOut} onClick={add}>
            {soldOut ? "Sold out" : "Add to bag"}
          </button>
          <Link href={`/product/${product.slug}`} onClick={onClose} className="link-underline self-center text-xs uppercase tracking-[0.16em] text-taupe">
            View full details
          </Link>
        </div>
      </div>
    </div>
  );
}
