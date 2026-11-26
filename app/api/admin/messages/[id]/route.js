import ContactMessage from "@/models/ContactMessage";
import { adminRoute } from "@/lib/admin-api";
import { ok } from "@/lib/api";

export const PATCH = adminRoute(async (_r, { params }) => { const { id } = await params; await ContactMessage.updateOne({ _id: id }, { isRead: true }); return ok({}); });
export const DELETE = adminRoute(async (_r, { params }) => { const { id } = await params; await ContactMessage.findByIdAndDelete(id); return ok({}); });
