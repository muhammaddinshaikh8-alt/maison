"use client";

import { useRef, useState } from "react";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { api } from "@/lib/client-api";
import { useToast } from "./AdminShell";

// images: [{url, publicId}] ; multiple=false keeps a single image
export default function ImageUploader({ value, onChange, folder = "products", multiple = true, max = 10 }) {
  const ref = useRef(null);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const list = multiple ? value || [] : value?.url ? [value] : [];

  async function pick(e) {
    const files = [...e.target.files].slice(0, max - list.length);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f));
      fd.append("folder", folder);
      const { images } = await api("/api/admin/upload", { method: "POST", formData: fd });
      onChange(multiple ? [...list, ...images] : images[0]);
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }
  const remove = (i) => onChange(multiple ? list.filter((_, x) => x !== i) : { url: "", publicId: "" });
  const move = (i, d) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  const reorder = (from, to) => {
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
    const next = [...list];
    const [image] = next.splice(from, 1);
    next.splice(to, 0, image);
    onChange(next);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {list.map((img, i) => (
        <div
          key={img.url}
          draggable={multiple && list.length > 1}
          onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); setDragIndex(i); }}
          onDragOver={(e) => { if (dragIndex !== null) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; } }}
          onDrop={(e) => { e.preventDefault(); reorder(Number(e.dataTransfer.getData("text/plain")), i); setDragIndex(null); }}
          onDragEnd={() => setDragIndex(null)}
          title={multiple && list.length > 1 ? "Drag to reorder images" : undefined}
          className={`group relative h-28 w-24 overflow-hidden rounded border border-beige bg-cream ${multiple && list.length > 1 ? "cursor-grab active:cursor-grabbing" : ""} ${dragIndex === i ? "opacity-50" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt="" className="h-full w-full object-cover" />
          <button type="button" onClick={() => remove(i)} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-ivory p-1"><X size={12} /></button>
          {multiple && list.length > 1 && (
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ivory/90 px-1 text-xs opacity-0 transition group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} aria-label="Move earlier">←</button>{i === 0 && <span>Main</span>}<button type="button" onClick={() => move(i, 1)} aria-label="Move later">→</button>
            </div>
          )}
        </div>
      ))}
      {list.length < max && (
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="flex h-28 w-24 flex-col items-center justify-center gap-1 rounded border border-dashed border-taupe/50 text-xs text-taupe hover:border-espresso">
          {busy ? <Loader2 className="animate-spin" size={18} /> : <ImagePlus size={20} />}{busy ? "Uploading" : "Upload"}
        </button>
      )}
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} hidden onChange={pick} />
    </div>
  );
}
