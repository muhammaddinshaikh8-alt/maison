"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { EASE } from "@/components/ui/Motion";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Best selling" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

// All state lives in the URL, so every filter is shareable and server-rendered from the database.
export default function ShopFilters({ categories, facets, total, symbol, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const selectedSizes = sp.getAll("size");
  const selectedColors = sp.getAll("color");
  const category = sp.get("category") || "";
  const sort = sp.get("sort") || "newest";
  const inStock = sp.get("availability") === "in-stock";

  const [min, setMin] = useState(sp.get("minPrice") || "");
  const [max, setMax] = useState(sp.get("maxPrice") || "");
  useEffect(() => {
    setMin(sp.get("minPrice") || "");
    setMax(sp.get("maxPrice") || "");
  }, [sp]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function push(mutate) {
    const next = new URLSearchParams(sp.toString());
    mutate(next);
    next.delete("page"); // any filter change resets pagination
    startTransition(() => router.push(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }));
  }
  const toggleMulti = (key, value) =>
    push((n) => {
      const cur = n.getAll(key);
      n.delete(key);
      (cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]).forEach((v) => n.append(key, v));
    });
  const setSingle = (key, value) => push((n) => (value ? n.set(key, value) : n.delete(key)));

  const activeCount = selectedSizes.length + selectedColors.length + (category ? 1 : 0) + (inStock ? 1 : 0) + (sp.get("minPrice") || sp.get("maxPrice") ? 1 : 0);
  const clearAll = () => startTransition(() => router.push(`${pathname}${sp.get("q") ? `?q=${encodeURIComponent(sp.get("q"))}` : ""}`, { scroll: false }));

  const panel = (
    <div className="space-y-9">
      <Group title="Category">
        <ul className="space-y-2.5">
          <li>
            <button onClick={() => setSingle("category", "")} className={`text-sm ${!category ? "text-espresso underline underline-offset-4" : "text-taupe hover:text-charcoal"}`}>All pieces</button>
          </li>
          {categories.map((c) => (
            <li key={c._id}>
              <button onClick={() => setSingle("category", c.slug)} className={`text-sm ${category === c.slug ? "text-espresso underline underline-offset-4" : "text-taupe hover:text-charcoal"}`}>{c.name}</button>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Price">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            push((n) => {
              min ? n.set("minPrice", min) : n.delete("minPrice");
              max ? n.set("maxPrice", max) : n.delete("maxPrice");
            });
          }}
          className="flex items-center gap-2"
        >
          <input type="number" min="0" inputMode="numeric" placeholder={facets.priceMin ? String(facets.priceMin) : "Min"} value={min} onChange={(e) => setMin(e.target.value)} className="input !min-h-10 !px-3" aria-label={`Minimum price (${symbol})`} />
          <span className="text-taupe">–</span>
          <input type="number" min="0" inputMode="numeric" placeholder={facets.priceMax ? String(facets.priceMax) : "Max"} value={max} onChange={(e) => setMax(e.target.value)} className="input !min-h-10 !px-3" aria-label={`Maximum price (${symbol})`} />
          <button className="btn btn-outline !min-h-10 !px-4">Go</button>
        </form>
      </Group>

      {facets.sizes.length > 0 && (
        <Group title="Size">
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((s) => (
              <button key={s} onClick={() => toggleMulti("size", s)} aria-pressed={selectedSizes.includes(s)} className={`h-10 min-w-10 border px-2.5 text-sm transition ${selectedSizes.includes(s) ? "border-espresso bg-espresso text-ivory" : "border-beige hover:border-espresso"}`}>{s}</button>
            ))}
          </div>
        </Group>
      )}

      {facets.colors.length > 0 && (
        <Group title="Color">
          <div className="flex flex-wrap gap-3">
            {facets.colors.map((c) => (
              <button key={c.name} onClick={() => toggleMulti("color", c.name)} aria-pressed={selectedColors.includes(c.name)} title={c.name} aria-label={c.name} className={`h-9 w-9 rounded-full border p-[3px] transition ${selectedColors.includes(c.name) ? "border-espresso" : "border-transparent hover:border-beige"}`}>
                <span className="block h-full w-full rounded-full border border-black/10" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </Group>
      )}

      <Group title="Availability">
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={inStock} onChange={(e) => setSingle("availability", e.target.checked ? "in-stock" : "")} className="h-4 w-4 accent-[#302820]" />
          In stock only
        </label>
      </Group>

      {activeCount > 0 && (
        <button onClick={clearAll} className="link-underline text-xs uppercase tracking-[0.16em] text-taupe">Clear all filters ({activeCount})</button>
      )}
    </div>
  );

  return (
    <div className="lg:flex lg:gap-14">
      <aside className="sticky top-28 hidden max-h-[calc(100svh-8rem)] w-60 shrink-0 self-start overflow-y-auto pr-2 lg:block" aria-label="Filters">
        {panel}
      </aside>

      <div className={`min-w-0 flex-1 transition-opacity ${pending ? "opacity-60" : ""}`}>
        <div className="mb-8 flex items-center justify-between gap-4 border-y border-beige py-4">
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] lg:hidden">
            <SlidersHorizontal size={16} strokeWidth={1.4} /> Filters{activeCount > 0 && ` (${activeCount})`}
          </button>
          <p className="hidden text-sm text-taupe lg:block">{total} {total === 1 ? "piece" : "pieces"}</p>
          <div className="flex items-center gap-3">
            <label htmlFor="sort" className="eyebrow max-sm:hidden">Sort</label>
            <select id="sort" value={sort} onChange={(e) => setSingle("sort", e.target.value === "newest" ? "" : e.target.value)} className="cursor-pointer border-0 bg-transparent py-1 pr-6 text-sm outline-none">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        {children}
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-espresso/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-sm flex-col bg-ivory" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.5, ease: EASE }}>
              <div className="flex items-center justify-between border-b border-beige px-6 py-5">
                <p className="font-serif text-2xl">Filters</p>
                <button onClick={() => setOpen(false)} aria-label="Close filters" className="p-1"><X size={22} strokeWidth={1.4} /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-8">{panel}</div>
              <div className="border-t border-beige p-5">
                <button onClick={() => setOpen(false)} className="btn btn-primary w-full">Show {total} {total === 1 ? "piece" : "pieces"}</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Group({ title, children }) {
  return (
    <div>
      <p className="eyebrow mb-4 !text-charcoal">{title}</p>
      {children}
    </div>
  );
}
