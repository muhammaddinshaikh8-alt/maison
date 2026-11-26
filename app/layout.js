import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource-variable/inter";
import "@/styles/globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Maison Élise — Luxury Women's Footwear", template: "%s | Maison Élise" },
  description: "Handcrafted luxury slippers, slides, heels and bridal footwear designed for the modern woman.",
  openGraph: {
    type: "website",
    siteName: "Maison Élise",
    title: "Maison Élise — Luxury Women's Footwear",
    description: "Handcrafted luxury slippers, slides, heels and bridal footwear.",
  },
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: "#FAF8F4", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
