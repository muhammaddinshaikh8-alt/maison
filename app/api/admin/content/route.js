import Banner from "@/models/Banner";
import { crudRoutes } from "@/lib/admin-api";
import { bannerSchema } from "@/lib/admin-schemas";
import { cleanText } from "@/lib/sanitize";

const c = crudRoutes({
  Model: Banner,
  schema: bannerSchema,
  sort: { type: 1, sortOrder: 1 },
  filter: (sp) => (sp.get("type") ? { type: String(sp.get("type")) } : {}),
  prepare: (v) => ({ ...v, eyebrow: cleanText(v.eyebrow, 80), title: cleanText(v.title, 160), subtitle: cleanText(v.subtitle, 400), quote: cleanText(v.quote, 600), author: cleanText(v.author, 80), ctaLabel: cleanText(v.ctaLabel, 40) }),
});
export const GET = c.list;
export const POST = c.create;
