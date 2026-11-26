import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/services/settings";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

// Server-side gate: non-admins never receive any admin UI. (Every /api/admin route re-checks the role too.)
export default async function AdminLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (user.role !== "admin" || !adminEmail || user.email.toLowerCase() !== adminEmail) redirect("/");
  const settings = await getSettings();
  return <AdminShell user={user} storeName={settings.storeName}>{children}</AdminShell>;
}
