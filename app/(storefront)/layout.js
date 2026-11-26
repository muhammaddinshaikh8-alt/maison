import { getSettings, publicSettings } from "@/services/settings";
import { getActiveCategories } from "@/services/catalog";
import { getCurrentUser } from "@/lib/auth";
import { StoreProvider } from "@/components/storefront/StoreProvider";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import SearchOverlay from "@/components/storefront/SearchOverlay";
import Toaster from "@/components/storefront/Toaster";
import CartDrawer from "@/components/storefront/CartDrawer";

// Settings, categories and the session are live data; never prerender at build time.
export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }) {
  const [settings, categories, user] = await Promise.all([getSettings(), getActiveCategories(), getCurrentUser()]);
  const pub = publicSettings(settings);

  return (
    <StoreProvider settings={pub} user={user}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-espresso focus:px-4 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <Header categories={categories.filter((c) => c.smartType === "none")} />
      <main id="main">{children}</main>
      <Footer settings={pub} />
      <SearchOverlay />
      <CartDrawer />
      <Toaster />
    </StoreProvider>
  );
}
