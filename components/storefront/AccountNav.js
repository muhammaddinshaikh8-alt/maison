"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "./StoreProvider";

const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "My orders" },
  { href: "/account/wishlist", label: "Wishlist" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/profile", label: "Profile & password" },
];

export default function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { notify } = useStore();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    try { localStorage.removeItem("maison_wishlist_v1"); } catch {}
    notify("Signed out");
    router.push("/");
    router.refresh();
  }

  return (
    <nav aria-label="Account" className="flex gap-1 overflow-x-auto border-b border-beige lg:flex-col lg:gap-0 lg:border-b-0 lg:border-r lg:pr-8">
      {LINKS.map((l) => {
        const active = l.href === "/account" ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={`whitespace-nowrap px-3 py-3 text-xs uppercase tracking-[0.16em] transition lg:px-0 ${active ? "text-espresso lg:translate-x-1" : "text-taupe hover:text-charcoal"}`}>
            {l.label}
          </Link>
        );
      })}
      <button onClick={logout} className="whitespace-nowrap px-3 py-3 text-left text-xs uppercase tracking-[0.16em] text-taupe hover:text-charcoal lg:px-0 lg:pt-6">Sign out</button>
    </nav>
  );
}
