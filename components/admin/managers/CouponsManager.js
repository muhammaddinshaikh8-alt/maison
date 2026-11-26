"use client";

import CrudManager, { Badge } from "../CrudManager";
import { formatDate } from "@/lib/utils";

const defaults = { code: "", description: "", type: "percentage", value: "", maxDiscount: "", minOrderAmount: 0, expiresAt: "", usageLimit: "", isActive: true };

export default function CouponsManager() {
  return (
    <CrudManager
      title="Coupons" subtitle="Discount codes customers can apply in the bag or at checkout." endpoint="/api/admin/coupons" singular="Coupon" defaults={defaults}
      toForm={(c) => ({ ...defaults, ...c, maxDiscount: c.maxDiscount ?? "", usageLimit: c.usageLimit ?? "", expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : "" })}
      toBody={(f) => ({ ...f, value: Number(f.value), minOrderAmount: Number(f.minOrderAmount) || 0 })}
      columns={[
        { label: "Code", render: (c) => <div><div className="font-medium tracking-wider">{c.code}</div><div className="text-xs text-taupe">{c.description}</div></div> },
        { label: "Discount", render: (c) => (c.type === "percentage" ? `${c.value}%${c.maxDiscount ? ` (max ${c.maxDiscount})` : ""}` : `${c.value} off`) },
        { label: "Min order", key: "minOrderAmount" },
        { label: "Used", render: (c) => `${c.usedCount}${c.usageLimit ? ` / ${c.usageLimit}` : ""}` },
        { label: "Expires", render: (c) => (c.expiresAt ? formatDate(c.expiresAt) : "Never") },
        { label: "Status", render: (c) => (c.expiresAt && new Date(c.expiresAt) < new Date() ? <Badge value="cancelled" label="Expired" /> : <Badge value={c.isActive ? "active" : "inactive"} />) },
      ]}
      fields={[
        { name: "code", label: "Code", span: 1 },
        { name: "type", label: "Type", type: "select", span: 1, options: [{ value: "percentage", label: "Percentage" }, { value: "fixed", label: "Fixed amount" }] },
        { name: "value", label: "Value", type: "number", span: 1, hint: "Percent (1–100) or amount." },
        { name: "maxDiscount", label: "Max discount", type: "number", span: 1, hint: "Optional cap for percentage coupons.", showIf: (f) => f.type === "percentage" },
        { name: "minOrderAmount", label: "Minimum order amount", type: "number", span: 1 },
        { name: "usageLimit", label: "Usage limit", type: "number", span: 1, hint: "Leave blank for unlimited." },
        { name: "expiresAt", label: "Expiry date", type: "date", span: 1 },
        { name: "description", label: "Internal note" },
        { name: "isActive", label: "Active", type: "checkbox" },
      ]}
    />
  );
}
