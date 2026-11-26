import connectDB from "@/lib/db";
import Category from "@/models/Category";
import { getSettings } from "@/services/settings";
import ProductsTable from "@/components/admin/ProductsTable";
import { serialize } from "@/lib/utils";

export const metadata = { title: "Products" };

export default async function Page() {
  await connectDB();
  const [categories, s] = await Promise.all([Category.find().sort({ name: 1 }).select("name").lean(), getSettings()]);
  return <ProductsTable categories={serialize(categories)} symbol={s.currency.symbol} />;
}
