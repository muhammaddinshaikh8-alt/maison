import StoreSettings from "@/models/StoreSettings";
import { adminRoute } from "@/lib/admin-api";
import { ok, readJson } from "@/lib/api";
import { settingsSchema } from "@/lib/admin-schemas";
import { cleanText, cleanMultiline } from "@/lib/sanitize";
import { serialize } from "@/lib/utils";

export const GET = adminRoute(async () => {
  const s = (await StoreSettings.findOne({ key: "main" }).lean()) || (await StoreSettings.create({ key: "main" })).toObject();
  return ok({ settings: serialize(s) });
});

export const PUT = adminRoute(async (request) => {
  const v = settingsSchema.parse(await readJson(request));
  v.storeName = cleanText(v.storeName, 80);
  v.tagline = cleanText(v.tagline, 200);
  v.announcement = cleanText(v.announcement, 200);
  v.returnPolicy = cleanMultiline(v.returnPolicy, 2000);
  const s = await StoreSettings.findOneAndUpdate({ key: "main" }, { $set: v }, { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }).lean();
  return ok({ settings: serialize(s) });
});
