import "server-only";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import connectDB from "@/lib/db";
import { serialize } from "@/lib/utils";

// Wraps an admin route: authenticates + authorises (role read from DB) before running.
export function adminRoute(fn) {
  return handler(async (request, ctx) => {
    const admin = await requireAdmin();
    await connectDB();
    return fn(request, ctx, admin);
  });
}

// Generic list/create/update/delete for simple models (categories, coupons, banners).
export function crudRoutes({ Model, schema, prepare = (v) => v, sort = { createdAt: -1 }, filter = () => ({}), beforeDelete }) {
  const list = adminRoute(async (request) => {
    const items = await Model.find(filter(request.nextUrl.searchParams)).sort(sort).lean();
    return ok({ items: serialize(items) });
  });
  const create = adminRoute(async (request) => {
    const v = schema.parse(await readJson(request));
    const doc = await Model.create(await prepare(v));
    return ok({ item: serialize(doc.toObject()) }, 201);
  });
  const update = adminRoute(async (request, { params }) => {
    const { id } = await params;
    const v = schema.parse(await readJson(request));
    const doc = await Model.findById(id);
    if (!doc) throw new ApiError("Not found.", 404);
    doc.set(await prepare(v, doc));
    await doc.save();
    return ok({ item: serialize(doc.toObject()) });
  });
  const remove = adminRoute(async (_request, { params }) => {
    const { id } = await params;
    const doc = await Model.findById(id);
    if (!doc) throw new ApiError("Not found.", 404);
    if (beforeDelete) await beforeDelete(doc);
    await doc.deleteOne();
    return ok({});
  });
  return { list, create, update, remove };
}
