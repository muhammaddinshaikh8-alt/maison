import Link from "next/link";
import { Heart } from "lucide-react";
import { requireAccountUser } from "@/lib/account";
import connectDB from "@/lib/db";
import Wishlist from "@/models/Wishlist";
import { getProductsByIds } from "@/services/catalog";
import ProductGrid from "@/components/storefront/ProductGrid";
import WishlistLocal from "@/components/storefront/WishlistLocal";
import { EmptyState } from "@/components/ui/Primitives";

export const metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await requireAccountUser();
  await connectDB();
  const wl = await Wishlist.findOne({ user: user.id }).lean();
  const products = await getProductsByIds((wl?.products || []).map(String));
  return (
    <div>
      <h2 className="mb-6 text-3xl">Wishlist</h2>
      {products.length === 0 ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" body="Tap the heart on any piece to save it here." action={<Link href="/shop" className="btn btn-primary">Discover pieces</Link>} />
      ) : (
        <ProductGrid products={products} columns="lg:grid-cols-3" />
      )}
      <WishlistLocal serverIds={products.map((p) => p._id)} />
    </div>
  );
}
