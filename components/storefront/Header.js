"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Heart, User, ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { useStore } from "./StoreProvider";
import { EASE } from "@/components/ui/Motion";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop" },
  { label: "New Arrivals", href: "/shop?flag=new" },
  { label: "Best Sellers", href: "/shop?flag=bestseller" },
  { label: "Collections", href: "/collections", dropdown: true },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Header({ categories = [] }) {
  const { settings, user, cartCount, wishlist, setCartOpen, setSearchOpen, hydrated } = useStore();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setDropdown(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      {settings.announcement && (
        <div className="bg-espresso px-4 py-2.5 text-center text-[0.68rem] uppercase tracking-[0.22em] text-ivory">
          {settings.announcement}
        </div>
      )}
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-500 ${
          scrolled ? "border-beige bg-ivory/95 backdrop-blur" : "border-transparent bg-ivory"
        }`}
      >
        <div className="container-luxe flex h-[72px] items-center justify-between gap-4">
          <button className="-ml-2 p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={22} strokeWidth={1.4} />
          </button>

          <Link href="/" className="font-serif text-2xl tracking-[0.12em] uppercase md:text-[1.7rem] lg:mr-6">
            {settings.storeName}
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {NAV.map((item) =>
              item.dropdown ? (
                <div key={item.label} className="relative" onMouseEnter={() => setDropdown(true)} onMouseLeave={() => setDropdown(false)}>
                  <Link
                    href={item.href}
                    className="link-underline inline-flex items-center gap-1 py-2 text-[0.72rem] uppercase tracking-[0.18em]"
                    aria-haspopup="true"
                    aria-expanded={dropdown}
                  >
                    {item.label}
                    <ChevronDown size={12} className={`transition-transform duration-300 ${dropdown ? "rotate-180" : ""}`} />
                  </Link>
                  <AnimatePresence>
                    {dropdown && categories.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="absolute left-1/2 top-full w-64 -translate-x-1/2 pt-3"
                      >
                        <div className="border border-beige bg-ivory p-3">
                          {categories.map((c) => (
                            <Link
                              key={c._id}
                              href={`/shop?category=${c.slug}`}
                              className="block px-3 py-2.5 text-sm text-charcoal transition-colors hover:bg-cream"
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`link-underline py-2 text-[0.72rem] uppercase tracking-[0.18em] ${pathname === item.href ? "text-espresso" : "text-charcoal"}`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-0.5 md:gap-2">
            <button className="p-2.5" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search size={20} strokeWidth={1.4} />
            </button>
            <Link href="/account/wishlist" className="relative hidden p-2.5 sm:block" aria-label="Wishlist">
              <Heart size={20} strokeWidth={1.4} />
              {hydrated && wishlist.length > 0 && <Badge>{wishlist.length}</Badge>}
            </Link>
            <Link href={user ? "/account" : "/login"} className="hidden p-2.5 sm:block" aria-label={user ? "My account" : "Sign in"}>
              <User size={20} strokeWidth={1.4} />
            </Link>
            <button className="relative p-2.5" onClick={() => setCartOpen(true)} aria-label={`Shopping bag, ${cartCount} items`}>
              <ShoppingBag size={20} strokeWidth={1.4} />
              {hydrated && cartCount > 0 && <Badge>{cartCount}</Badge>}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-espresso/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-sm flex-col bg-ivory"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.55, ease: EASE }}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-beige px-6">
                <span className="font-serif text-xl uppercase tracking-[0.12em]">{settings.storeName}</span>
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="p-2">
                  <X size={22} strokeWidth={1.4} />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-8">
                {NAV.filter((n) => !n.dropdown).map((item, i) => (
                  <motion.div key={item.label} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: EASE }}>
                    <Link href={item.href} className="block border-b border-beige py-4 font-serif text-3xl">
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
                {categories.length > 0 && (
                  <div className="mt-8">
                    <p className="eyebrow mb-3">Collections</p>
                    <div className="grid grid-cols-2 gap-x-4">
                      {categories.map((c) => (
                        <Link key={c._id} href={`/shop?category=${c.slug}`} className="py-2 text-sm text-taupe">
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </nav>
              <div className="grid grid-cols-2 gap-3 border-t border-beige p-6">
                <Link href={user ? "/account" : "/login"} className="btn btn-outline">
                  {user ? "Account" : "Sign in"}
                </Link>
                <Link href="/account/wishlist" className="btn btn-outline">
                  Wishlist
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function Badge({ children }) {
  return (
    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-espresso px-1 text-[0.6rem] leading-none text-ivory">
      {children}
    </span>
  );
}
