"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductImage from "@/components/ui/ProductImage";

export default function ProductGallery({ images = [], name }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });
  const list = images.length ? images : [{ url: "", alt: name }];
  const current = list[index];

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ active: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className={`grid gap-3 ${list.length > 1 ? "lg:grid-cols-[88px_minmax(0,1fr)]" : "lg:grid-cols-1"}`}>
      {list.length > 1 && (
        <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:max-h-[582px] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pr-1" role="tablist" aria-label="Product images">
          {list.map((img, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === index}
              aria-label={`View image ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`relative aspect-[4/5] w-20 shrink-0 overflow-hidden border bg-cream lg:w-full ${i === index ? "border-espresso" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <ProductImage src={img.url} alt="" sizes="88px" />
            </button>
          ))}
        </div>
      )}

      <div className="relative order-1 aspect-[4/5] overflow-hidden bg-cream lg:order-2" onMouseMove={current.url ? move : undefined} onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}>
        <ProductImage src={current.url} alt={current.alt || name} priority sizes="(min-width:1024px) 45vw, 100vw" className="object-contain" />
        {current.url && zoom.active && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden bg-no-repeat md:block"
            style={{ backgroundImage: `url(${current.url})`, backgroundSize: "220%", backgroundPosition: `${zoom.x}% ${zoom.y}%` }}
          />
        )}
        {list.length > 1 && (
          <>
            <button aria-label="Previous image" onClick={() => setIndex((index - 1 + list.length) % list.length)} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-ivory/90 lg:hidden">
              <ChevronLeft size={18} />
            </button>
            <button aria-label="Next image" onClick={() => setIndex((index + 1) % list.length)} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-ivory/90 lg:hidden">
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
