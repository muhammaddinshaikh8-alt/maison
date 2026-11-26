"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import ProductImage from "@/components/ui/ProductImage";
import { Price, Spinner } from "@/components/ui/Primitives";
import { EASE } from "@/components/ui/Motion";

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen, settings } = useStore();
  const router = useRouter();
  const inputRef = useRef(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 150);
    else {
      setQ("");
      setResults([]);
    }
    const onKey = (e) => e.key === "Escape" && setSearchOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  // Debounced live search against the database.
  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q.trim())}&limit=6`, { signal: controller.signal });
        const data = await res.json();
        if (data.success) setResults(data.products);
      } catch {
        /* aborted or offline */
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [q]);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-[60] overflow-y-auto bg-ivory"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
        >
          <div className="container-luxe py-6">
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl uppercase tracking-[0.12em]">{settings.storeName}</span>
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="p-2">
                <X size={24} strokeWidth={1.3} />
              </button>
            </div>
            <form onSubmit={submit} className="mx-auto mt-12 flex max-w-3xl items-center gap-4 border-b border-espresso pb-4 md:mt-20">
              <Search size={22} strokeWidth={1.3} className="text-taupe" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search slippers, slides, heels…"
                className="w-full bg-transparent font-serif text-3xl outline-none placeholder:text-taupe/60 md:text-4xl"
                aria-label="Search products"
              />
              {loading && <Spinner className="text-taupe" />}
            </form>

            <div className="mx-auto mt-10 max-w-3xl pb-16">
              {q.trim().length >= 2 && !loading && results.length === 0 && (
                <p className="text-center text-taupe">No pieces found for “{q}”. Try a different word.</p>
              )}
              <ul className="divide-y divide-beige">
                {results.map((p) => (
                  <li key={p._id}>
                    <Link href={`/product/${p.slug}`} onClick={() => setSearchOpen(false)} className="flex items-center gap-5 py-4">
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-cream">
                        <ProductImage src={p.images?.[0]?.url} alt={p.name} sizes="64px" />
                      </div>
                      <div className="flex-1">
                        <p className="font-serif text-xl">{p.name}</p>
                        <Price price={p.price} salePrice={p.salePrice} symbol={settings.currency.symbol} className="text-sm text-taupe" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              {results.length > 0 && (
                <button onClick={submit} className="btn btn-outline mt-8 w-full">
                  View all results
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
