import { requireAccountUser } from "@/lib/account";
import connectDB from "@/lib/db";
import Address from "@/models/Address";
import AddressManager from "@/components/storefront/AddressManager";
import { serialize } from "@/lib/utils";

export const metadata = { title: "Saved addresses" };

export default async function AddressesPage() {
  const user = await requireAccountUser();
  await connectDB();
  const addresses = serialize(await Address.find({ user: user.id }).sort({ isDefault: -1, createdAt: -1 }).lean());
  return <AddressManager addresses={addresses} />;
}
