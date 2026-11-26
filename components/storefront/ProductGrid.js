"use client";

import { useState } from "react";
import ProductCard from "./ProductCard";
import QuickView from "./QuickView";
import { Stagger, StaggerItem } from "@/components/ui/Motion";

export default function ProductGrid({ products, columns = "lg:grid-cols-4", priorityCount = 0 }) {
  const [quick, setQuick] = useState(null);
  return (
    <>
      <Stagger className={`grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-14 ${columns}`}>
        {products.map((p, i) => (
          <StaggerItem key={p._id}>
            <ProductCard product={p} onQuickView={setQuick} priority={i < priorityCount} />
          </StaggerItem>
        ))}
      </Stagger>
      <QuickView card={quick} onClose={() => setQuick(null)} />
    </>
  );
}
