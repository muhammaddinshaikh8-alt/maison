import connectDB from "@/lib/db";
import Address from "@/models/Address";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { addressInput, cleanAddress } from "@/lib/address";
import { requireUser } from "@/lib/auth";
import { serialize } from "@/lib/utils";

export const GET = handler(async () => {
  const me = await requireUser();
  await connectDB();
  const list = await Address.find({ user: me.id }).sort({ isDefault: -1, createdAt: -1 }).lean();
  return ok({ addresses: serialize(list) });
});

export const POST = handler(async (request) => {
  const me = await requireUser();
  const v = addressInput.parse(await readJson(request));
  await connectDB();
  const count = await Address.countDocuments({ user: me.id });
  if (count >= 10) throw new ApiError("You can save up to 10 addresses.", 400);
  const makeDefault = v.isDefault || count === 0;
  if (makeDefault) await Address.updateMany({ user: me.id }, { isDefault: false });
  const doc = await Address.create({ ...cleanAddress(v), user: me.id, isDefault: makeDefault });
  return ok({ address: serialize(doc.toObject()) }, 201);
});
