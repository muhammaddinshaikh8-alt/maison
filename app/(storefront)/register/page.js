import { redirect } from "next/navigation";
import AuthForm from "@/components/storefront/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create account", robots: { index: false } };

export default async function RegisterPage({ searchParams }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  if (await getCurrentUser()) redirect("/account");
  return <div className="container-luxe py-16 md:py-24"><AuthForm mode="register" next={next} /></div>;
}
