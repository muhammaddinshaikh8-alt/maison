import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AccountNav from "@/components/storefront/AccountNav";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AccountLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  return (
    <div className="container-luxe py-12 md:py-20">
      <header className="mb-10">
        <p className="eyebrow mb-3">My account</p>
        <h1 className="text-5xl md:text-6xl">Hello, {user.name.split(" ")[0]}</h1>
      </header>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-16">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
