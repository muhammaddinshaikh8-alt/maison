import connectDB from "@/lib/db";
import Address from "@/models/Address";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { addressInput, cleanAddress } from "@/lib/address";
import { serialize } from "@/lib/utils";

export const PUT = handler(async (request, { params }) => {
  const me = await requireUser();
  const { id } = await params;
  const v = addressInput.parse(await readJson(request));
  await connectDB();
  // Scoped by user so one customer can never modify another's address.
  const doc = await Address.findOne({ _id: id, user: me.id });
  if (!doc) throw new ApiError("Address not found.", 404);
  if (v.isDefault) await Address.updateMany({ user: me.id }, { isDefault: false });
  Object.assign(doc, cleanAddress(v), { isDefault: v.isDefault || doc.isDefault });
  await doc.save();
  return ok({ address: serialize(doc.toObject()) });
});

export const DELETE = handler(async (_request, { params }) => {
  const me = await requireUser();
  const { id } = await params;
  await connectDB();
  const doc = await Address.findOneAndDelete({ _id: id, user: me.id });
  if (!doc) throw new ApiError("Address not found.", 404);
  if (doc.isDefault) {
    const next = await Address.findOne({ user: me.id }).sort({ createdAt: -1 });
    if (next) await Address.updateOne({ _id: next._id }, { isDefault: true });
  }
  return ok({});
});
