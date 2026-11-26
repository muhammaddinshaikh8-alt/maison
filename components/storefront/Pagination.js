import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

function pageHref(searchParams, page) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (k === "page" || v == null) continue;
    (Array.isArray(v) ? v : [v]).forEach((x) => p.append(k, x));
  }
  if (page > 1) p.set("page", String(page));
  const qs = p.toString();
  return qs ? `?${qs}` : "?";
}

export default function Pagination({ page, pages, searchParams }) {
  if (pages <= 1) return null;
  const window = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) window.push(i);

  const base = "flex h-11 min-w-11 items-center justify-center border px-3 text-sm transition";
  return (
    <nav className="mt-16 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 && (
        <Link href={pageHref(searchParams, page - 1)} aria-label="Previous page" className={`${base} border-beige hover:border-espresso`}>
          <ChevronLeft size={16} />
        </Link>
      )}
      {window[0] > 1 && <span className="px-1 text-taupe">…</span>}
      {window.map((n) => (
        <Link key={n} href={pageHref(searchParams, n)} aria-current={n === page ? "page" : undefined} className={`${base} ${n === page ? "border-espresso bg-espresso text-ivory" : "border-beige hover:border-espresso"}`}>
          {n}
        </Link>
      ))}
      {window[window.length - 1] < pages && <span className="px-1 text-taupe">…</span>}
      {page < pages && (
        <Link href={pageHref(searchParams, page + 1)} aria-label="Next page" className={`${base} border-beige hover:border-espresso`}>
          <ChevronRight size={16} />
        </Link>
      )}
    </nav>
  );
}
