import { handler, ok } from "@/lib/api";
import { queryProducts, getProductsByIds } from "@/services/catalog";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { ApiError } from "@/lib/api";
import { ensureString } from "@/lib/sanitize";

export const GET = handler(async (request) => {
  const rl = rateLimit(`products:${clientIp(request)}`, { limit: 120, windowMs: 60_000 });
  if (!rl.ok) throw new ApiError("Too many requests.", 429);

  const sp = request.nextUrl.searchParams;
  const list = (key) =>
    sp
      .getAll(key)
      .flatMap((v) => ensureString(v).split(","))
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 30);

  const ids = list("ids").slice(0, 12);
  if (ids.length) return ok({ products: await getProductsByIds(ids) });

  const result = await queryProducts({
    category: ensureString(sp.get("category")) || undefined,
    q: ensureString(sp.get("q")) || undefined,
    minPrice: sp.get("minPrice"),
    maxPrice: sp.get("maxPrice"),
    sizes: list("size"),
    colors: list("color"),
    availability: ensureString(sp.get("availability")) || undefined,
    sort: ensureString(sp.get("sort")) || "newest",
    page: sp.get("page"),
    limit: sp.get("limit"),
    flag: ensureString(sp.get("flag")) || undefined,
  });
  return ok(result);
});
