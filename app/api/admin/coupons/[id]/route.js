import Coupon from "@/models/Coupon";
import { crudRoutes } from "@/lib/admin-api";
import { couponSchema } from "@/lib/admin-schemas";
import { cleanText } from "@/lib/sanitize";

const c = crudRoutes({ Model: Coupon, schema: couponSchema, prepare: (v) => ({ ...v, code: v.code.toUpperCase(), description: cleanText(v.description, 200) }) });
export const PUT = c.update;
export const DELETE = c.remove;
