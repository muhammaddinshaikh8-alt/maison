"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ProductImage from "@/components/ui/ProductImage";
import { EASE } from "@/components/ui/Motion";

const FALLBACK = [
  {
    _id: "fallback",
    eyebrow: "The Autumn–Winter Collection",
    title: "Quiet luxury, underfoot",
    subtitle: "Handcrafted slippers, slides and heels in the softest leathers and suedes.",
    ctaLabel: "Shop the collection",
    ctaLink: "/shop",
    image: { url: "" },
  },
];

export default function Hero({ slides }) {
  const list = slides?.length ? slides : FALLBACK;
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (list.length < 2 || reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % list.length), 7000);
    return () => clearInterval(t);
  }, [list.length, reduce]);

  const s = list[i];

  return (
    <section className="relative overflow-hidden bg-cream" aria-roledescription="carousel" aria-label="Featured">
      <div className="grid min-h-[calc(100svh-110px)] lg:grid-cols-[1fr_1.15fr]">
        <div className="order-2 flex items-center px-5 py-16 md:px-10 lg:order-1 lg:pl-16 xl:pl-24 lg:pr-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={s._id}
              initial={reduce ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -14 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="max-w-xl"
            >
              {s.eyebrow && <p className="eyebrow mb-6">{s.eyebrow}</p>}
              <h1 className="text-[3.2rem] leading-[0.98] md:text-7xl xl:text-[5.6rem]">{s.title}</h1>
              {s.subtitle && <p className="mt-6 max-w-md text-base text-taupe md:text-lg">{s.subtitle}</p>}
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href={s.ctaLink || "/shop"} className="btn btn-primary">
                  {s.ctaLabel || "Shop now"}
                </Link>
                <Link href="/shop?flag=new" className="btn btn-outline">
                  New arrivals
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {list.length > 1 && (
            <div className="absolute bottom-6 left-5 flex gap-2 md:left-10 lg:left-16 xl:left-24" role="tablist" aria-label="Choose slide">
              {list.map((x, idx) => (
                <button
                  key={x._id}
                  role="tab"
                  aria-selected={idx === i}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setI(idx)}
                  className="group py-3"
                >
                  <span className={`block h-px w-10 transition-all duration-500 ${idx === i ? "bg-espresso" : "bg-taupe/40 group-hover:bg-taupe"}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative order-1 aspect-[4/5] overflow-hidden lg:order-2 lg:aspect-auto">
          <AnimatePresence mode="sync">
            <motion.div
              key={s._id}
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 1.5, ease: EASE }}
            >
              <ProductImage src={s.image?.url} alt={s.title} priority sizes="(min-width:1024px) 55vw, 100vw" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
