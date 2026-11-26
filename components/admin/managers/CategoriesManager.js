"use client";

import CrudManager, { Thumb, Badge } from "../CrudManager";

const defaults = { name: "", slug: "", description: "", image: { url: "", publicId: "" }, status: "active", smartType: "none", sortOrder: 0 };

export default function CategoriesManager() {
  return (
    <CrudManager
      title="Categories" subtitle="Organise the shop. Smart categories fill themselves from product flags." endpoint="/api/admin/categories" singular="Category" folder="categories" defaults={defaults}
      columns={[
        { label: "Category", render: (c) => <div className="flex items-center gap-3"><Thumb src={c.image?.url} /><div><div className="font-medium">{c.name}</div><div className="text-xs text-taupe">/{c.slug}</div></div></div> },
        { label: "Type", render: (c) => (c.smartType === "none" ? "Standard" : c.smartType === "new" ? "Smart · New arrivals" : "Smart · Best sellers") },
        { label: "Order", key: "sortOrder" },
        { label: "Status", render: (c) => <Badge value={c.status} /> },
      ]}
      fields={[
        { name: "name", label: "Name" },
        { name: "slug", label: "URL slug", hint: "Leave blank to generate from the name.", span: 1 },
        { name: "sortOrder", label: "Display order", type: "number", span: 1 },
        { name: "description", label: "Description", type: "textarea" },
        { name: "image", label: "Image", type: "image" },
        { name: "smartType", label: "Category type", type: "select", span: 1, options: [{ value: "none", label: "Standard (assign products)" }, { value: "new", label: "Smart: New arrivals" }, { value: "bestseller", label: "Smart: Best sellers" }] },
        { name: "status", label: "Status", type: "select", span: 1, options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }] },
      ]}
    />
  );
}
