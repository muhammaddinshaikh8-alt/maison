import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { getHomeData } from "@/services/catalog";
import Hero from "@/components/storefront/home/Hero";
import ProductGrid from "@/components/storefront/ProductGrid";
import NewsletterForm from "@/components/storefront/NewsletterForm";
import ProductImage from "@/components/ui/ProductImage";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Motion";
import { SectionHeading } from "@/components/ui/Primitives";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Luxury Women's Slippers, Slides & Heels",
  description: "Discover handcrafted luxury footwear: flat slippers, slides, bridal shoes, party heels and everyday essentials.",
  alternates: { canonical: "/" },
};

function ViewAll({ href, label = "View all" }) {
  return (
    <Link href={href} className="link-underline inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em]">
      {label} <ArrowRight size={14} />
    </Link>
  );
}

export default async function HomePage() {
  const data = await getHomeData();
  const { hero, collections, bestSellers, newArrivals, categories, promo, testimonials, gallery, featured } = data;

  // Gallery falls back to product photography when no gallery tiles are curated.
  const galleryTiles = gallery.length
    ? gallery.map((g) => ({ id: g._id, url: g.image?.url, alt: g.title || "Gallery", href: g.ctaLink || "/shop" }))
    : [...featured, ...bestSellers, ...newArrivals]
        .filter((p, i, arr) => arr.findIndex((x) => x._id === p._id) === i)
        .slice(0, 6)
        .map((p) => ({ id: p._id, url: p.images?.[0]?.url, alt: p.name, href: `/product/${p.slug}` }));

  return (
    <>
      <Hero slides={hero} />

      {collections.length > 0 && (
        <section className="container-luxe pt-24 md:pt-32">
          <SectionHeading eyebrow="Featured collections" title="Curated for every moment" />
          <Stagger className="grid gap-4 md:grid-cols-3 md:gap-6">
            {collections.slice(0, 3).map((c) => (
              <StaggerItem key={c._id}>
                <Link href={c.ctaLink || "/shop"} className="group relative block aspect-[3/4] overflow-hidden bg-cream">
                  <ProductImage src={c.image?.url} alt={c.title} className="transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-105" sizes="(min-width:768px) 33vw, 100vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-ivory">
                    {c.eyebrow && <p className="eyebrow mb-2 !text-ivory/75">{c.eyebrow}</p>}
                    <h3 className="text-4xl">{c.title}</h3>
                    <span className="link-underline mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em]">
                      {c.ctaLabel || "Explore"} <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="container-luxe pt-24 md:pt-32">
          <SectionHeading eyebrow="Most loved" title="Best sellers" action={<ViewAll href="/shop?flag=bestseller" />} align="left" />
          <ProductGrid products={bestSellers.slice(0, 8)} />
        </section>
      )}

      {categories.length > 0 && (
        <section className="container-luxe pt-24 md:pt-32">
          <SectionHeading eyebrow="Shop by category" title="Find your style" />
          <Stagger className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {categories.slice(0, 8).map((c) => (
              <StaggerItem key={c._id}>
                <Link href={`/shop?category=${c.slug}`} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-cream">
                    <ProductImage src={c.image?.url} alt={c.name} objectFit="contain" className="transition-transform duration-[1200ms] ease-[var(--ease-luxe)] group-hover:scale-105" sizes="(min-width:768px) 25vw, 50vw" />
                  </div>
                  <p className="mt-4 text-center font-serif text-2xl transition-colors group-hover:text-taupe">{c.name}</p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <section className="mt-24 bg-cream py-24 md:mt-32 md:py-32">
        <div className="container-luxe grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <Reveal className="relative aspect-[4/5] overflow-hidden bg-beige">
            <ProductImage src={featured[0]?.images?.[0]?.url || bestSellers[0]?.images?.[0]?.url} alt="Craftsmanship" sizes="(min-width:1024px) 45vw, 100vw" />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow mb-5">Our story</p>
            <h2 className="text-5xl md:text-6xl">Made slowly, worn for years</h2>
            <p className="mt-7 max-w-lg text-lg text-taupe">
              Every pair begins with a single idea: comfort should never compromise elegance. Our artisans cut, stitch and finish each silhouette by hand,
              using responsibly sourced leathers, plush linings and cushioned insoles that feel as good as they look.
            </p>
            <p className="mt-5 max-w-lg text-taupe">From the quiet luxury of a morning slipper to a bridal heel made for the first dance — designed to be lived in.</p>
            <Link href="/about" className="btn btn-outline mt-10">Discover our story</Link>
          </Reveal>
        </div>
      </section>

      {promo.length > 0 && (
        <section className="container-luxe grid gap-4 pt-24 md:grid-cols-2 md:gap-6 md:pt-32">
          {promo.slice(0, 2).map((b, i) => (
            <Reveal key={b._id} delay={i * 0.1}>
              <Link href={b.ctaLink || "/shop"} className="group relative flex aspect-[4/3] items-end overflow-hidden bg-cream md:aspect-[5/4]">
                <ProductImage src={b.image?.url} alt={b.title} className="transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-105" sizes="(min-width:768px) 50vw, 100vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 to-transparent" />
                <div className="relative p-8 text-ivory md:p-10">
                  {b.eyebrow && <p className="eyebrow mb-3 !text-ivory/75">{b.eyebrow}</p>}
                  <h3 className="text-4xl md:text-5xl">{b.title}</h3>
                  {b.subtitle && <p className="mt-3 max-w-sm text-ivory/85">{b.subtitle}</p>}
                  <span className="btn btn-light mt-6 !min-h-11">{b.ctaLabel || "Shop now"}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className="container-luxe pt-24 md:pt-32">
          <SectionHeading eyebrow="Just landed" title="New arrivals" action={<ViewAll href="/shop?flag=new" />} align="left" />
          <ProductGrid products={newArrivals.slice(0, 4)} />
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="mt-24 bg-cream py-24 md:mt-32 md:py-28">
          <div className="container-luxe">
            <SectionHeading eyebrow="Kind words" title="Loved by our clients" />
            <Stagger className="grid gap-8 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <StaggerItem key={t._id}>
                  <figure className="h-full border border-beige bg-ivory p-8 text-center">
                    <div className="mb-5 flex justify-center gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} size={14} className="fill-champagne text-champagne" strokeWidth={1.5} />
                      ))}
                    </div>
                    <blockquote className="font-serif text-2xl leading-snug">“{t.quote}”</blockquote>
                    <figcaption className="eyebrow mt-6">{t.author}</figcaption>
                  </figure>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {galleryTiles.length > 0 && (
        <section className="pt-24 md:pt-32">
          <SectionHeading eyebrow="@maisonelise" title="In the wild" />
          <Stagger className="grid grid-cols-3 gap-1 md:grid-cols-6 md:gap-2">
            {galleryTiles.map((g) => (
              <StaggerItem key={g.id}>
                <Link href={g.href} className="group relative block aspect-square overflow-hidden bg-cream" aria-label={g.alt}>
                  <ProductImage src={g.url} alt={g.alt} className="transition-transform duration-[1200ms] ease-[var(--ease-luxe)] group-hover:scale-110" sizes="(min-width:768px) 17vw, 33vw" />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <section className="container-luxe pt-24 md:pt-32">
        <Reveal className="flex flex-col items-center border border-beige px-6 py-16 text-center md:py-24">
          <p className="eyebrow mb-4">Newsletter</p>
          <h2 className="text-4xl md:text-6xl">Be the first to know</h2>
          <p className="mt-4 mb-10 max-w-md text-taupe">New collections, private sales and styling notes — delivered occasionally, never noisily.</p>
          <NewsletterForm tone="light" />
        </Reveal>
      </section>
    </>
  );
}
