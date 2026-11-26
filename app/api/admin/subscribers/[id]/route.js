import Newsletter from "@/models/Newsletter";
import { adminRoute } from "@/lib/admin-api";
import { ok } from "@/lib/api";

export const DELETE = adminRoute(async (_r, { params }) => {
  const { id } = await params;
  await Newsletter.findByIdAndDelete(id);
  return ok({});
});
