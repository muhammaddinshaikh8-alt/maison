import { redirect } from "next/navigation";
import AuthForm from "@/components/storefront/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const user = await getCurrentUser();
  if (user) redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");
  return <div className="container-luxe py-16 md:py-24"><AuthForm mode="login" next={next} /></div>;
}
