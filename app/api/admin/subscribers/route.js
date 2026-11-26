import Newsletter from "@/models/Newsletter";
import { adminRoute } from "@/lib/admin-api";
import { ok } from "@/lib/api";
import { serialize } from "@/lib/utils";

export const GET = adminRoute(async () => ok({ items: serialize(await Newsletter.find().sort({ createdAt: -1 }).limit(2000).lean()) }));
