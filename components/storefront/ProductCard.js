"use client";

import Link from "next/link";
import { Heart, Eye } from "lucide-react";
import { useStore } from "./StoreProvider";
import ProductImage from "@/components/ui/ProductImage";
import { Price, DiscountBadge, Stars } from "@/components/ui/Primitives";

export default function ProductCard({ product, onQuickView, priority = false }) {
  const { wishlist, toggleWishlist, settings } = useStore();
  const liked = wishlist.includes(product._id);
  const [first, second] = product.images || [];
  const href = `/product/${product.slug}`;

  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <Link href={href} aria-label={product.name} className="absolute inset-0 block">
          <ProductImage
            src={first?.url}
            alt={first?.alt || product.name}
            priority={priority}
            className={`transition-all duration-[900ms] ease-[var(--ease-luxe)] ${second ? "group-hover:opacity-0" : "group-hover:scale-105"}`}
          />
          {second && (
            <ProductImage
              src={second.url}
              alt={second.alt || product.name}
              className="opacity-0 transition-all duration-[900ms] ease-[var(--ease-luxe)] group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <DiscountBadge price={product.price} salePrice={product.salePrice} />
          {product.isNewArrival && <span className="bg-ivory px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.18em]">New</span>}
          {!product.inStock && <span className="bg-ivory px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-taupe">Sold out</span>}
        </div>

        <button
          onClick={() => toggleWishlist(product._id)}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center bg-ivory/90 transition hover:bg-ivory"
        >
          <Heart size={18} strokeWidth={1.4} className={liked ? "fill-espresso text-espresso" : ""} />
        </button>

        {onQuickView && product.inStock && (
          <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-500 ease-[var(--ease-luxe)] group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">
            <button onClick={() => onQuickView(product)} className="btn btn-light w-full !min-h-11">
              <Eye size={14} /> Quick view
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 text-center">
        <Link href={href} className="font-serif text-xl leading-tight transition-colors hover:text-taupe md:text-[1.35rem]">
          {product.name}
        </Link>
        <div className="mt-1.5 text-sm">
          <Price price={product.price} salePrice={product.salePrice} symbol={settings.currency.symbol} />
        </div>
        {product.ratingCount > 0 && (
          <div className="mt-1.5 flex items-center justify-center gap-1.5">
            <Stars value={product.ratingAvg} size={12} />
            <span className="text-xs text-taupe">({product.ratingCount})</span>
          </div>
        )}
        {product.colors?.length > 1 && (
          <div className="mt-2.5 flex items-center justify-center gap-1.5" aria-label="Available colors">
            {product.colors.slice(0, 5).map((c) => (
              <span key={c.name} title={c.name} className="h-3 w-3 rounded-full border border-beige" style={{ background: c.hex }} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
