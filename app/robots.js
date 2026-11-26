export default function robots() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/account", "/checkout", "/order-confirmation", "/login", "/register", "/reset-password", "/forgot-password"] }],
    sitemap: `${site}/sitemap.xml`,
  };
}
