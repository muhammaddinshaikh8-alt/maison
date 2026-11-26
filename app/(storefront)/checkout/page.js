import PageShell from "@/components/storefront/PageShell";
import CheckoutForm from "@/components/storefront/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";
import connectDB from "@/lib/db";
import Address from "@/models/Address";
import { serialize } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  let addresses = [];
  if (user) {
    await connectDB();
    addresses = serialize(await Address.find({ user: user.id }).sort({ isDefault: -1, createdAt: -1 }).lean());
  }
  return (
    <PageShell title="Checkout" narrow={false}>
      <CheckoutForm user={user} addresses={addresses} />
    </PageShell>
  );
}
