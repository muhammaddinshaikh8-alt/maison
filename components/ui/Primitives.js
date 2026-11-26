import { Star, Loader2 } from "lucide-react";
import { formatPrice, discountPercent } from "@/lib/utils";

export function Price({ price, salePrice, symbol = "PKR", className = "" }) {
  const onSale = salePrice != null && salePrice < price;
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className={onSale ? "text-charcoal" : ""}>{formatPrice(onSale ? salePrice : price, symbol)}</span>
      {onSale && <span className="text-taupe line-through text-[0.85em]">{formatPrice(price, symbol)}</span>}
    </span>
  );
}

export function DiscountBadge({ price, salePrice }) {
  const pct = discountPercent(price, salePrice);
  if (!pct) return null;
  return <span className="bg-espresso px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-ivory">−{pct}%</span>;
}

export function Stars({ value = 0, size = 14, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(value) ? "fill-champagne text-champagne" : "text-beige"} strokeWidth={1.5} />
      ))}
    </span>
  );
}

export function Spinner({ className = "" }) {
  return <Loader2 className={`animate-spin ${className}`} size={18} aria-hidden />;
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-cream ${className}`} aria-hidden />;
}

export function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
      {Icon && <Icon size={34} strokeWidth={1} className="mb-5 text-champagne" />}
      <h3 className="text-3xl">{title}</h3>
      {body && <p className="mt-3 max-w-sm text-taupe">{body}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = "center", action }) {
  return (
    <div className={`mb-12 flex flex-col gap-4 md:mb-16 ${align === "center" ? "items-center text-center" : "items-start"} ${action ? "md:flex-row md:items-end md:justify-between" : ""}`}>
      <div className={align === "center" ? "flex flex-col items-center" : ""}>
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 className="text-4xl md:text-5xl lg:text-6xl">{title}</h2>
        {subtitle && <p className="mt-4 max-w-xl text-taupe">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
