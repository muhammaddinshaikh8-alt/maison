import { notFound } from "next/navigation";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import ProductForm from "@/components/admin/ProductForm";
import { serialize } from "@/lib/utils";

export const metadata = { title: "Edit product" };

export default async function Page({ params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDB();
  const [product, categories] = await Promise.all([Product.findById(id).lean(), Category.find().sort({ name: 1 }).select("name").lean()]);
  if (!product) notFound();
  return <ProductForm product={serialize({ ...product, category: String(product.category) })} categories={serialize(categories)} />;
}
