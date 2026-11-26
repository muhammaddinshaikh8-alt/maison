import Link from "next/link";
import PageShell from "@/components/storefront/PageShell";
import ProductImage from "@/components/ui/ProductImage";
import { Stagger, StaggerItem } from "@/components/ui/Motion";
import { getActiveCategories } from "@/services/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Collections", description: "Explore every collection — slippers, slides, bridal, party wear, heels and more." };

export default async function CollectionsPage() {
  const categories = await getActiveCategories();
  return (
    <PageShell eyebrow="Collections" title="Shop by collection" narrow={false}>
      <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <StaggerItem key={c._id}>
            <Link href={`/shop?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-cream">
              <ProductImage src={c.image?.url} alt={c.name} className="transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-105" sizes="(min-width:1024px) 33vw, 50vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                <h2 className="text-3xl">{c.name}</h2>
                {c.description && <p className="mt-2 line-clamp-2 text-sm text-ivory/80">{c.description}</p>}
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </PageShell>
  );
}
