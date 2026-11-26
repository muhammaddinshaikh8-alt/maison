"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { api } from "@/lib/client-api";
import ImageUploader from "./ImageUploader";
import { Field, PageHeader, Toggle } from "./ui";
import { useToast } from "./AdminShell";
import { Spinner } from "@/components/ui/Primitives";

const SIZE_PRESETS = ["36", "37", "38", "39", "40", "41"];
const sizeSort = (a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b);
const key = (s, c) => `${s}|${c}`;

export default function ProductForm({ product, categories }) {
  const router = useRouter();
  const toast = useToast();
  const editing = !!product;

  const [f, setF] = useState(() => ({
    name: product?.name || "", sku: product?.sku || "", description: product?.description || "",
    price: product?.price ?? "", salePrice: product?.salePrice ?? "", category: product?.category || categories[0]?._id || "",
    status: product?.status || "published", lowStockThreshold: product?.lowStockThreshold ?? 5,
    isFeatured: !!product?.isFeatured, isNewArrival: !!product?.isNewArrival, isBestSeller: !!product?.isBestSeller,
  }));
  const [images, setImages] = useState(product?.images || []);
  const [colors, setColors] = useState(product?.colors?.length ? product.colors : [{ name: "Black", hex: "#1a1a1a" }]);
  const [sizes, setSizes] = useState(() => [...new Set((product?.variants || []).map((v) => v.size))].sort(sizeSort));
  const [stock, setStock] = useState(() => Object.fromEntries((product?.variants || []).map((v) => [key(v.size, v.color), { stock: v.stock, sku: v.sku || "", _id: v._id }])));
  const [specs, setSpecs] = useState(product?.specifications || []);
  const [sizeInput, setSizeInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const addSize = (s) => { const v = s.trim(); if (v && !sizes.includes(v)) setSizes([...sizes, v].sort(sizeSort)); setSizeInput(""); };
  const colorNames = colors.map((c) => c.name.trim()).filter(Boolean);
  const totalStock = useMemo(() => sizes.reduce((n, s) => n + colorNames.reduce((m, c) => m + (Number(stock[key(s, c)]?.stock) || 0), 0), 0), [sizes, colorNames, stock]);

  async function submit(e) {
    e.preventDefault();
    setErrors({});
    if (!colorNames.length) return toast("Add at least one color", "error");
    if (!sizes.length) return toast("Add at least one size", "error");
    const variants = sizes.flatMap((s) => colorNames.map((c) => { const x = stock[key(s, c)] || {}; return { ...(x._id && { _id: x._id }), size: s, color: c, sku: x.sku || `${f.sku}-${s}-${c.slice(0, 3).toUpperCase()}`, stock: Number(x.stock) || 0 }; }));
    setSaving(true);
    try {
      const body = { ...f, price: Number(f.price), salePrice: f.salePrice === "" ? null : Number(f.salePrice), lowStockThreshold: Number(f.lowStockThreshold), images, colors: colors.filter((c) => c.name.trim()), variants, specifications: specs.filter((s) => s.label && s.value) };
      await api(editing ? `/api/admin/products/${product._id}` : "/api/admin/products", { method: editing ? "PUT" : "POST", body });
      toast(editing ? "Product saved" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (err) { setErrors(err.fields || {}); toast(err.message, "error"); } finally { setSaving(false); }
  }

  const input = "input !min-h-11 !bg-white";
  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title={editing ? "Edit product" : "New product"} actions={<><button type="button" onClick={() => router.push("/admin/products")} className="btn btn-outline !min-h-11">Cancel</button><button className="btn btn-primary !min-h-11" disabled={saving}>{saving ? <Spinner /> : "Save product"}</button></>} />
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <section className="admin-card space-y-5 p-6">
            <Field label="Name" error={errors.name}><input className={input} value={f.name} onChange={set("name")} required /></Field>
            <Field label="Description" error={errors.description}><textarea rows={6} className={input} value={f.description} onChange={set("description")} /></Field>
          </section>
          <section className="admin-card p-6"><h2 className="mb-4 text-2xl">Images</h2><ImageUploader value={images} onChange={setImages} />{errors.images && <p className="field-error">{errors.images}</p>}<p className="mt-3 text-xs text-taupe">The first image is the main photo; the second appears on hover. Up to 10 images.</p></section>

          <section className="admin-card space-y-5 p-6">
            <h2 className="text-2xl">Colors</h2>
            <div className="space-y-2">
              {colors.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="color" value={c.hex} onChange={(e) => setColors(colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="h-11 w-12 cursor-pointer rounded border border-beige bg-white p-1" aria-label="Color swatch" />
                  <input className={input} value={c.name} onChange={(e) => setColors(colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Color name, e.g. Champagne" aria-label="Color name" />
                  <button type="button" onClick={() => setColors(colors.filter((_, j) => j !== i))} aria-label="Remove color" className="p-2 text-taupe hover:text-danger"><X size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={() => setColors([...colors, { name: "", hex: "#cccccc" }])} className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"><Plus size={14} /> Add color</button>
            </div>
          </section>

          <section className="admin-card space-y-5 p-6">
            <h2 className="text-2xl">Sizes & stock</h2>
            <div>
              <p className="label">Sizes</p>
              <div className="flex flex-wrap items-center gap-2">
                {sizes.map((s) => <span key={s} className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-sm">{s}<button type="button" onClick={() => setSizes(sizes.filter((x) => x !== s))} aria-label={`Remove size ${s}`}><X size={12} /></button></span>)}
                <input value={sizeInput} onChange={(e) => setSizeInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSize(sizeInput); } }} onBlur={() => addSize(sizeInput)} placeholder="Add size ↵" className="w-28 rounded border border-beige bg-white px-3 py-1.5 text-sm" aria-label="Add size" />
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-taupe">Quick add: {SIZE_PRESETS.filter((s) => !sizes.includes(s)).map((s) => <button type="button" key={s} onClick={() => addSize(s)} className="underline-offset-2 hover:underline">{s}</button>)}</div>
            </div>
            {sizes.length > 0 && colorNames.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-sm">
                  <thead><tr><th className="admin-th">Size</th>{colorNames.map((c) => <th key={c} className="admin-th">{c}</th>)}</tr></thead>
                  <tbody>{sizes.map((s) => (
                    <tr key={s}><td className="admin-td font-medium">{s}</td>{colorNames.map((c) => (
                      <td key={c} className="admin-td"><input type="number" min="0" value={stock[key(s, c)]?.stock ?? 0} onChange={(e) => setStock((p) => ({ ...p, [key(s, c)]: { ...p[key(s, c)], stock: e.target.value } }))} className="w-20 rounded border border-beige bg-white px-2 py-1.5" aria-label={`Stock for size ${s}, ${c}`} /></td>
                    ))}</tr>
                  ))}</tbody>
                </table>
                <p className="mt-3 text-sm text-taupe">Total stock: <strong className="text-charcoal">{totalStock}</strong></p>
              </div>
            )}
            {errors.variants && <p className="field-error">{errors.variants}</p>}
          </section>

          <section className="admin-card space-y-3 p-6">
            <h2 className="text-2xl">Specifications</h2>
            {specs.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input className={input} placeholder="e.g. Material" value={s.label} onChange={(e) => setSpecs(specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} aria-label="Specification label" />
                <input className={input} placeholder="e.g. Italian suede" value={s.value} onChange={(e) => setSpecs(specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} aria-label="Specification value" />
                <button type="button" onClick={() => setSpecs(specs.filter((_, j) => j !== i))} aria-label="Remove specification" className="p-2 text-taupe hover:text-danger"><X size={16} /></button>
              </div>
            ))}
            <button type="button" onClick={() => setSpecs([...specs, { label: "", value: "" }])} className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"><Plus size={14} /> Add specification</button>
          </section>
        </div>

        <div className="space-y-6">
          <section className="admin-card space-y-5 p-6">
            <Field label="Status"><select className={input} value={f.status} onChange={set("status")}><option value="published">Published</option><option value="draft">Draft (hidden)</option></select></Field>
            <Field label="Category" error={errors.category}><select className={input} value={f.category} onChange={set("category")}>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
            <Field label="SKU" error={errors.sku}><input className={input} value={f.sku} onChange={set("sku")} /></Field>
          </section>
          <section className="admin-card space-y-5 p-6">
            <Field label="Price" error={errors.price}><input type="number" min="0" step="1" className={input} value={f.price} onChange={set("price")} /></Field>
            <Field label="Sale price (optional)" error={errors.salePrice} hint="Must be lower than the regular price."><input type="number" min="0" step="1" className={input} value={f.salePrice} onChange={set("salePrice")} /></Field>
            <Field label="Low-stock alert at" hint="Alert when total stock is at or below this."><input type="number" min="0" className={input} value={f.lowStockThreshold} onChange={set("lowStockThreshold")} /></Field>
          </section>
          <section className="admin-card space-y-4 p-6">
            <h2 className="text-2xl">Merchandising</h2>
            <Toggle checked={f.isFeatured} onChange={(v) => setF((p) => ({ ...p, isFeatured: v }))} label="Featured" />
            <Toggle checked={f.isNewArrival} onChange={(v) => setF((p) => ({ ...p, isNewArrival: v }))} label="New arrival" />
            <Toggle checked={f.isBestSeller} onChange={(v) => setF((p) => ({ ...p, isBestSeller: v }))} label="Best seller" />
          </section>
        </div>
      </div>
    </form>
  );
}
