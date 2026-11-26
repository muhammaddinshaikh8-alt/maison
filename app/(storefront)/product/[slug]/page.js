import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts, getReviews } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import ProductGallery from "@/components/storefront/ProductGallery";
import ProductPurchase from "@/components/storefront/ProductPurchase";
import ProductGrid from "@/components/storefront/ProductGrid";
import Reviews from "@/components/storefront/Reviews";
import RecentlyViewed from "@/components/storefront/RecentlyViewed";
import { SectionHeading } from "@/components/ui/Primitives";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  const desc = (p.description || `${p.name} — luxury women's footwear.`).replace(/\s+/g, " ").slice(0, 160);
  const img = p.images?.[0]?.url;
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title: p.name, description: desc, images: img ? [{ url: img }] : undefined },
    twitter: { card: "summary_large_image", title: p.name, description: desc, images: img ? [img] : undefined },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, reviews, settings] = await Promise.all([getRelatedProducts(product), getReviews(product._id), getSettings()]);
  const sym = settings.currency.symbol;
  const deliveryNote = `Delivery in 3–7 business days. ${formatPrice(settings.shipping.flatRate, sym)} flat rate — free over ${formatPrice(settings.shipping.freeThreshold, sym)}.${settings.payments.codEnabled ? " Cash on delivery available." : ""}`;

  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.images?.map((i) => i.url),
    offers: {
      "@type": "Offer",
      url: `${site}/product/${product.slug}`,
      priceCurrency: settings.currency.code,
      price: product.salePrice ?? product.price,
      availability: product.totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.ratingCount > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: product.ratingAvg, reviewCount: product.ratingCount } }),
  };

  const { lowStockThreshold, soldCount, ...clientProduct } = product;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-luxe py-8 md:py-14">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.16em] text-taupe">
          <Link href="/" className="hover:text-charcoal">Home</Link> <span className="mx-2">/</span>
          <Link href="/shop" className="hover:text-charcoal">Shop</Link>
          {product.category && (<><span className="mx-2">/</span><Link href={`/shop?category=${product.category.slug}`} className="hover:text-charcoal">{product.category.name}</Link></>)}
        </nav>
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <ProductGallery images={product.images} name={product.name} />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductPurchase product={clientProduct} deliveryNote={deliveryNote} />
          </div>
        </div>
      </div>

      <Reviews product={clientProduct} reviews={reviews} />

      {related.length > 0 && (
        <section className="container-luxe pt-24">
          <SectionHeading eyebrow="You may also love" title="Related pieces" />
          <ProductGrid products={related} />
        </section>
      )}

      <RecentlyViewed excludeId={product._id} />
    </>
  );
}
