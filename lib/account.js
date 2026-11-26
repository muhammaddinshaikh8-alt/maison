import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// Layouts and pages render in parallel, so every account page must guard itself.
export async function requireAccountUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  return user;
}
