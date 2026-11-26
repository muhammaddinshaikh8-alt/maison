import { Suspense } from "react";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { queryProducts, getFilterFacets, getActiveCategories } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import ShopFilters from "@/components/storefront/ShopFilters";
import ProductGrid from "@/components/storefront/ProductGrid";
import Pagination from "@/components/storefront/Pagination";
import { EmptyState } from "@/components/ui/Primitives";

export const dynamic = "force-dynamic";

const FLAG_TITLES = { new: "New arrivals", bestseller: "Best sellers", featured: "Featured", sale: "Sale" };
const first = (v) => (Array.isArray(v) ? v[0] : v);
const many = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const title = sp.q ? `Search: ${first(sp.q)}` : FLAG_TITLES[first(sp.flag)] || "Shop all footwear";
  return {
    title,
    description: "Browse luxury women's slippers, slides, heels, sandals and bridal footwear.",
    alternates: { canonical: "/shop" },
    robots: sp.q || sp.page ? { index: false, follow: true } : undefined,
  };
}

export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const [result, facets, categories, settings] = await Promise.all([
    queryProducts({
      category: first(sp.category),
      q: first(sp.q),
      minPrice: first(sp.minPrice),
      maxPrice: first(sp.maxPrice),
      sizes: many(sp.size),
      colors: many(sp.color),
      availability: first(sp.availability),
      sort: first(sp.sort),
      page: first(sp.page),
      flag: first(sp.flag),
      limit: 12,
    }),
    getFilterFacets(),
    getActiveCategories(),
    getSettings(),
  ]);

  const activeCategory = categories.find((c) => c.slug === first(sp.category));
  const heading = sp.q ? `Results for “${first(sp.q)}”` : activeCategory?.name || FLAG_TITLES[first(sp.flag)] || "Shop all";

  return (
    <div className="container-luxe py-12 md:py-20">
      <header className="mb-12 text-center">
        <p className="eyebrow mb-4">{activeCategory ? "Collection" : "The collection"}</p>
        <h1 className="text-5xl md:text-7xl">{heading}</h1>
        {activeCategory?.description && <p className="mx-auto mt-5 max-w-xl text-taupe">{activeCategory.description}</p>}
      </header>

      <Suspense>
        <ShopFilters categories={categories.filter((c) => c.smartType === "none")} facets={facets} total={result.total} symbol={settings.currency.symbol}>
          {result.products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No pieces found"
              body="Try adjusting or clearing your filters to see more of the collection."
              action={<Link href="/shop" className="btn btn-outline">Clear filters</Link>}
            />
          ) : (
            <>
              <ProductGrid products={result.products} columns="lg:grid-cols-3" priorityCount={3} />
              <Pagination page={result.page} pages={result.pages} searchParams={sp} />
            </>
          )}
        </ShopFilters>
      </Suspense>
    </div>
  );
}
