"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/client-api";
import { Badge, ConfirmButton, Empty, Loading, PageHeader, Pager } from "./ui";
import { useToast } from "./AdminShell";
import { formatPrice } from "@/lib/utils";

export default function ProductsTable({ categories, symbol }) {
  const toast = useToast();
  const [q, setQ] = useState(""), [status, setStatus] = useState(""), [category, setCategory] = useState(""), [stock, setStock] = useState(""), [page, setPage] = useState(1);
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    try {
      const p = new URLSearchParams({ page, ...(q && { q }), ...(status && { status }), ...(category && { category }), ...(stock && { stock }) });
      setData(await api(`/api/admin/products?${p}`));
    } catch (e) { toast(e.message, "error"); setData({ items: [], pages: 0 }); }
  }, [q, status, category, stock, page, toast]);
  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);

  const remove = async (id) => { await api(`/api/admin/products/${id}`, { method: "DELETE" }); toast("Product deleted"); load(); };
  const sel = "rounded border border-beige bg-white px-3 py-2 text-sm";
  return (
    <>
      <PageHeader title="Products" actions={<Link href="/admin/products/new" className="btn btn-primary !min-h-11"><Plus size={16} /> Add product</Link>} />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name or SKU" className="w-full rounded border border-beige bg-white py-2 pl-9 pr-3 text-sm" aria-label="Search products" /></div>
        <select className={sel} value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Category"><option value="">All categories</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
        <select className={sel} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status"><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select>
        <select className={sel} value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }} aria-label="Stock"><option value="">Any stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
      </div>
      <div className="admin-card overflow-x-auto">
        {!data ? <Loading /> : data.items.length === 0 ? <Empty>No products found.</Empty> : (
          <table className="w-full min-w-[760px]">
            <thead><tr><th className="admin-th">Product</th><th className="admin-th">Category</th><th className="admin-th">Price</th><th className="admin-th">Stock</th><th className="admin-th">Status</th><th className="admin-th" /></tr></thead>
            <tbody>{data.items.map((p) => (
              <tr key={p._id}>
                <td className="admin-td"><div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}{p.images?.[0]?.url ? <img src={p.images[0].url} alt="" className="h-12 w-10 rounded object-cover" /> : <div className="h-12 w-10 rounded bg-cream" />}<div><Link href={`/admin/products/${p._id}`} className="font-medium hover:underline">{p.name}</Link><div className="text-xs text-taupe">{p.sku}</div></div></div></td>
                <td className="admin-td">{p.category?.name}</td>
                <td className="admin-td">{p.salePrice != null ? <><span>{formatPrice(p.salePrice, symbol)}</span> <s className="text-xs text-taupe">{formatPrice(p.price, symbol)}</s></> : formatPrice(p.price, symbol)}</td>
                <td className="admin-td">{p.totalStock === 0 ? <Badge value="out" label="Out of stock" /> : p.totalStock <= p.lowStockThreshold ? <Badge value="low" label={`Low · ${p.totalStock}`} /> : p.totalStock}</td>
                <td className="admin-td"><Badge value={p.status} /></td>
                <td className="admin-td"><div className="flex justify-end gap-3"><Link href={`/admin/products/${p._id}`} aria-label={`Edit ${p.name}`}><Pencil size={16} /></Link><ConfirmButton onConfirm={() => remove(p._id)} message={`Delete “${p.name}”? This cannot be undone.`} className="text-danger"><Trash2 size={16} aria-label={`Delete ${p.name}`} /></ConfirmButton></div></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page || 1} pages={data.pages} onPage={setPage} />}
    </>
  );
}
