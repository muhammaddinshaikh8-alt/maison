"use client";

import { useEffect, useState } from "react";
import ProductGrid from "./ProductGrid";
import { SectionHeading } from "@/components/ui/Primitives";

export default function RecentlyViewed({ excludeId }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let alive = true;
    try {
      const ids = JSON.parse(localStorage.getItem("maison_recent_v1") || "[]").filter((id) => id !== excludeId).slice(0, 4);
      if (!ids.length) return;
      fetch(`/api/products?ids=${ids.join(",")}`)
        .then((r) => r.json())
        .then((d) => alive && d.success && setProducts(d.products));
    } catch {
      /* ignore */
    }
    return () => {
      alive = false;
    };
  }, [excludeId]);

  if (!products.length) return null;
  return (
    <section className="container-luxe pt-24">
      <SectionHeading eyebrow="Your history" title="Recently viewed" />
      <ProductGrid products={products} />
    </section>
  );
}
