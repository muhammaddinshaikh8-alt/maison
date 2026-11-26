import ContactMessage from "@/models/ContactMessage";
import { adminRoute } from "@/lib/admin-api";
import { ok } from "@/lib/api";
import { serialize } from "@/lib/utils";

export const GET = adminRoute(async () => ok({ items: serialize(await ContactMessage.find().sort({ createdAt: -1 }).limit(200).lean()) }));
