"use client";

import CrudManager, { Thumb, Badge } from "../CrudManager";

const defaults = { type: "hero", eyebrow: "", title: "", subtitle: "", image: { url: "", publicId: "" }, ctaLabel: "", ctaLink: "", quote: "", author: "", rating: 5, sortOrder: 0, isActive: true };
const TABS = [{ value: "hero", label: "Hero banners" }, { value: "promo", label: "Promo banners" }, { value: "collection", label: "Featured collections" }, { value: "testimonial", label: "Testimonials" }, { value: "gallery", label: "Gallery" }];
const isT = (f) => f.type === "testimonial";

export default function ContentManager() {
  return (
    <CrudManager
      title="Website content" subtitle="Everything on the homepage that isn't a product." endpoint="/api/admin/content" singular="Item" tabs={TABS} defaults={defaults}
      columns={[
        { label: "Item", render: (b) => <div className="flex items-center gap-3">{b.type !== "testimonial" && <Thumb src={b.image?.url} />}<div><div className="font-medium">{b.title || b.author || "Untitled"}</div><div className="line-clamp-1 max-w-xs text-xs text-taupe">{b.quote || b.subtitle || b.ctaLink}</div></div></div> },
        { label: "Order", key: "sortOrder" },
        { label: "Status", render: (b) => <Badge value={b.isActive ? "active" : "inactive"} /> },
      ]}
      fields={[
        { name: "eyebrow", label: "Eyebrow text", showIf: (f) => !isT(f) && f.type !== "gallery" },
        { name: "title", label: "Title", showIf: (f) => !isT(f) },
        { name: "subtitle", label: "Subtitle", type: "textarea", showIf: (f) => f.type === "hero" || f.type === "promo" },
        { name: "quote", label: "Testimonial quote", type: "textarea", showIf: isT },
        { name: "author", label: "Customer name", span: 1, showIf: isT },
        { name: "rating", label: "Rating (1–5)", type: "number", span: 1, showIf: isT },
        { name: "image", label: "Image", type: "image", showIf: (f) => !isT(f) },
        { name: "ctaLabel", label: "Button label", span: 1, showIf: (f) => f.type !== "testimonial" && f.type !== "gallery" },
        { name: "ctaLink", label: "Link", span: 1, hint: "e.g. /shop?category=heels", showIf: (f) => !isT(f) },
        { name: "sortOrder", label: "Display order", type: "number", span: 1 },
        { name: "isActive", label: "Visible on site", type: "checkbox" },
      ]}
    />
  );
}
