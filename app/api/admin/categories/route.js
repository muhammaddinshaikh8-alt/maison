import Category from "@/models/Category";
import { crudRoutes } from "@/lib/admin-api";
import { categorySchema } from "@/lib/admin-schemas";
import { slugify } from "@/lib/utils";
import { cleanText } from "@/lib/sanitize";

const c = crudRoutes({
  Model: Category,
  schema: categorySchema,
  sort: { sortOrder: 1, name: 1 },
  prepare: (v) => ({ ...v, name: cleanText(v.name, 80), description: cleanText(v.description, 600), slug: slugify(v.slug || v.name) }),
});
export const GET = c.list;
export const POST = c.create;
