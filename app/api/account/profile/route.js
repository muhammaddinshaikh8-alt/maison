import { z } from "zod";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { handler, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cleanText } from "@/lib/sanitize";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  phone: z.string().trim().max(30).regex(/^$|^[+\d][\d\s\-()]{6,29}$/, "Enter a valid phone number").optional().default(""),
});

export const PATCH = handler(async (request) => {
  const me = await requireUser();
  const v = schema.parse(await readJson(request));
  await connectDB();
  const user = await User.findById(me.id);
  user.name = cleanText(v.name, 100);
  user.phone = cleanText(v.phone, 30);
  await user.save();
  return ok({ user: { name: user.name, phone: user.phone, email: user.email } });
});
