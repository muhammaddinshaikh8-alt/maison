"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";

const sizeSort = (a, b) => parseFloat(a) - parseFloat(b) || String(a).localeCompare(String(b));

// Shared by the product page and quick view. Handles color → size → quantity selection and
// only ever resolves to an in-stock variant. (The server re-validates everything at checkout.)
export function useVariantSelection(product) {
  const colors = product.colors?.length ? product.colors : [...new Set(product.variants.map((v) => v.color))].map((name) => ({ name, hex: "#ccc" }));
  const firstAvailable = product.variants.find((v) => v.stock > 0);
  const [color, setColor] = useState(firstAvailable?.color || colors[0]?.name || "");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const sizesForColor = useMemo(
    () =>
      [...new Set(product.variants.map((v) => v.size))].sort(sizeSort).map((s) => {
        const v = product.variants.find((x) => x.size === s && x.color === color);
        return { size: s, stock: v?.stock ?? 0, exists: !!v };
      }),
    [product.variants, color]
  );

  // Drop a size that is not purchasable in the newly chosen color.
  useEffect(() => {
    const cur = sizesForColor.find((s) => s.size === size);
    if (!cur || cur.stock <= 0) setSize("");
  }, [color, sizesForColor, size]);

  const variant = product.variants.find((v) => v.size === size && v.color === color) || null;
  const maxQty = Math.max(1, Math.min(10, variant?.stock || 1));

  useEffect(() => {
    setQuantity((q) => Math.min(q, maxQty));
  }, [maxQty]);

  return { colors, color, setColor, size, setSize, quantity, setQuantity, sizesForColor, variant, maxQty };
}

export default function VariantPicker({ sel, onSizeGuide }) {
  const { colors, color, setColor, size, setSize, quantity, setQuantity, sizesForColor, variant, maxQty } = sel;
  const lowStock = variant && variant.stock > 0 && variant.stock <= 5;

  return (
    <div className="space-y-7">
      <div>
        <p className="label !mb-3">
          Color: <span className="normal-case tracking-normal text-charcoal">{color}</span>
        </p>
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Color">
          {colors.map((c) => (
            <button
              key={c.name}
              role="radio"
              aria-checked={c.name === color}
              aria-label={c.name}
              title={c.name}
              onClick={() => setColor(c.name)}
              className={`h-9 w-9 rounded-full border p-[3px] transition ${c.name === color ? "border-espresso" : "border-transparent hover:border-beige"}`}
            >
              <span className="block h-full w-full rounded-full border border-black/10" style={{ background: c.hex }} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="label !mb-0">
            Size{size && <span className="ml-2 normal-case tracking-normal text-charcoal">{size}</span>}
          </p>
          {onSizeGuide && (
            <button type="button" onClick={onSizeGuide} className="link-underline text-xs uppercase tracking-[0.14em] text-taupe">
              Size guide
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
          {sizesForColor.map((s) => {
            const unavailable = !s.exists || s.stock <= 0;
            return (
              <button
                key={s.size}
                role="radio"
                aria-checked={s.size === size}
                disabled={unavailable}
                onClick={() => setSize(s.size)}
                title={unavailable ? "Out of stock" : undefined}
                className={`relative h-12 min-w-12 border px-3 text-sm transition ${
                  s.size === size
                    ? "border-espresso bg-espresso text-ivory"
                    : unavailable
                    ? "cursor-not-allowed border-beige text-taupe/50"
                    : "border-beige hover:border-espresso"
                }`}
              >
                {s.size}
                {unavailable && <span className="pointer-events-none absolute inset-0 overflow-hidden"><span className="absolute left-0 top-1/2 h-px w-full -rotate-[30deg] bg-taupe/40" /></span>}
              </button>
            );
          })}
        </div>
        {lowStock && <p className="mt-3 text-sm text-danger">Only {variant.stock} left in this size</p>}
      </div>

      <div>
        <p className="label !mb-3">Quantity</p>
        <div className="inline-flex items-center border border-beige">
          <button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} className="flex h-12 w-12 items-center justify-center disabled:opacity-30">
            <Minus size={15} />
          </button>
          <span className="w-10 text-center tabular-nums" aria-live="polite">{quantity}</span>
          <button aria-label="Increase quantity" onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} disabled={quantity >= maxQty || !variant} className="flex h-12 w-12 items-center justify-center disabled:opacity-30">
            <Plus size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
