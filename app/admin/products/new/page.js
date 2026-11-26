import connectDB from "@/lib/db";
import Category from "@/models/Category";
import ProductForm from "@/components/admin/ProductForm";
import { serialize } from "@/lib/utils";
import Link from "next/link";

export const metadata = { title: "New product" };

export default async function Page() {
  await connectDB();
  const categories = serialize(await Category.find().sort({ name: 1 }).select("name").lean());
  if (!categories.length) return <p className="admin-card p-8">Create a category first on the <Link href="/admin/categories" className="underline">Categories</Link> page.</p>;
  return <ProductForm categories={categories} />;
}
