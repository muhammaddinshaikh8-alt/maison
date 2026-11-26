import AuthForm from "@/components/storefront/AuthForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reset password", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  return <div className="container-luxe py-16 md:py-24"><AuthForm mode="reset" token={token} /></div>;
}
