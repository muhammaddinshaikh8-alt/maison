import Link from "next/link";
import NewsletterForm from "./NewsletterForm";

const SHOP = [
  { label: "Shop All", href: "/shop" },
  { label: "New Arrivals", href: "/shop?flag=new" },
  { label: "Best Sellers", href: "/shop?flag=bestseller" },
  { label: "Sale", href: "/shop?flag=sale" },
];
const HELP = [
  { label: "Contact Us", href: "/contact" },
  { label: "Shipping & Delivery", href: "/shipping" },
  { label: "Returns & Exchanges", href: "/returns" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Track Your Order", href: "/account/orders" },
];
const BRAND = [
  { label: "About Us", href: "/about" },
  { label: "Collections", href: "/collections" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export default function Footer({ settings }) {
  const social = settings.social || {};
  return (
    <footer className="mt-32 bg-espresso text-ivory">
      <div className="container-luxe py-20">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-serif text-3xl uppercase tracking-[0.14em]">{settings.storeName}</p>
            <p className="mt-4 max-w-xs text-ivory/70">{settings.tagline}</p>
            <p className="eyebrow mt-10 !text-ivory/60">Join our list</p>
            <p className="mt-2 mb-4 text-sm text-ivory/70">Early access to collections and private offers.</p>
            <NewsletterForm tone="dark" />
          </div>
          <FooterCol title="Shop" links={SHOP} />
          <FooterCol title="Client Care" links={HELP} />
          <div>
            <p className="eyebrow mb-5 !text-ivory/60">Maison</p>
            <ul className="space-y-3">
              {BRAND.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-underline text-ivory/85">{l.label}</Link>
                </li>
              ))}
            </ul>
            <address className="mt-8 space-y-1 text-sm not-italic text-ivory/70">
              <p>{settings.contact?.address}</p>
              <p>{settings.contact?.phone}</p>
              <p>{settings.contact?.email}</p>
            </address>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-ivory/15 pt-8 text-xs text-ivory/60 md:flex-row">
          <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            {social.instagram && <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="transition hover:text-ivory">Instagram</a>}
            {social.facebook && <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="transition hover:text-ivory">Facebook</a>}
            {social.tiktok && <a href={social.tiktok} target="_blank" rel="noopener noreferrer" className="transition hover:text-ivory">TikTok</a>}
            {social.pinterest && <a href={social.pinterest} target="_blank" rel="noopener noreferrer" className="transition hover:text-ivory">Pinterest</a>}
          </div>
          <Link href="https://md-dev.vercel.app/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 transition hover:text-ivory">
          <p>Crafted By <span className="text-white">MDEEN</span> Developer</p>
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <p className="eyebrow mb-5 !text-ivory/60">{title}</p>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="link-underline text-ivory/85">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
