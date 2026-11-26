"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/client-api";
import { Badge, ConfirmButton, Empty, Field, Loading, Modal, PageHeader, Toggle } from "./ui";
import ImageUploader from "./ImageUploader";
import { useToast } from "./AdminShell";
import { Spinner } from "@/components/ui/Primitives";

// Config-driven list + create/edit modal. fields: [{name,label,type,options,hint,showIf,span}]
export default function CrudManager({ title, subtitle, endpoint, singular, columns, fields, defaults, folder = "banners", query = "", toForm, toBody, tabs }) {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null); // null | {} (new) | item
  const [form, setForm] = useState(defaults);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState(tabs?.[0]?.value || "");

  const load = useCallback(async () => {
    try { setItems((await api(`${endpoint}${tab ? `?type=${tab}` : query}`)).items); } catch (e) { toast(e.message, "error"); setItems([]); }
  }, [endpoint, tab, query, toast]);
  useEffect(() => { setItems(null); load(); }, [load]);

  const open = (item) => { setErrors({}); setForm(item ? (toForm ? toForm(item) : { ...defaults, ...item }) : { ...defaults, ...(tab && { type: tab }) }); setEditing(item || {}); };
  const close = () => setEditing(null);
  const isNew = editing && !editing._id;

  async function save(e) {
    e.preventDefault();
    setSaving(true); setErrors({});
    try {
      const body = toBody ? toBody(form) : form;
      await api(isNew ? endpoint : `${endpoint}/${editing._id}`, { method: isNew ? "POST" : "PUT", body });
      toast(`${singular} ${isNew ? "created" : "saved"}`);
      close(); load();
    } catch (err) { setErrors(err.fields || {}); toast(err.message, "error"); } finally { setSaving(false); }
  }
  const remove = async (id) => { await api(`${endpoint}/${id}`, { method: "DELETE" }); toast(`${singular} deleted`); load(); };
  const set = (name, v) => setForm((p) => ({ ...p, [name]: v }));
  const input = "input !min-h-11 !bg-white";

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={<button onClick={() => open(null)} className="btn btn-primary !min-h-11"><Plus size={16} /> Add {singular.toLowerCase()}</button>} />
      {tabs && <div className="mb-5 flex flex-wrap gap-2" role="tablist">{tabs.map((t) => <button key={t.value} role="tab" aria-selected={tab === t.value} onClick={() => setTab(t.value)} className={`rounded-full border px-4 py-1.5 text-sm ${tab === t.value ? "border-espresso bg-espresso text-ivory" : "border-beige bg-white"}`}>{t.label}</button>)}</div>}
      <div className="admin-card overflow-x-auto">
        {!items ? <Loading /> : items.length === 0 ? <Empty>Nothing here yet.</Empty> : (
          <table className="w-full min-w-[640px]">
            <thead><tr>{columns.map((c) => <th key={c.label} className="admin-th">{c.label}</th>)}<th className="admin-th" /></tr></thead>
            <tbody>{items.map((it) => (
              <tr key={it._id}>{columns.map((c) => <td key={c.label} className="admin-td">{c.render ? c.render(it) : it[c.key]}</td>)}
                <td className="admin-td"><div className="flex justify-end gap-3"><button onClick={() => open(it)} aria-label={`Edit ${singular}`}><Pencil size={16} /></button><ConfirmButton onConfirm={() => remove(it._id)} className="text-danger"><Trash2 size={16} aria-label={`Delete ${singular}`} /></ConfirmButton></div></td></tr>
            ))}</tbody>
          </table>
        )}
      </div>

      <Modal open={!!editing} onClose={close} title={`${isNew ? "New" : "Edit"} ${singular.toLowerCase()}`}>
        <form onSubmit={save} noValidate className="grid gap-5 sm:grid-cols-2">
          {fields.filter((f) => !f.showIf || f.showIf(form)).map((f) => (
            <div key={f.name} className={f.span === 1 ? "" : "sm:col-span-2"}>
              {f.type === "checkbox" ? <Toggle checked={!!form[f.name]} onChange={(v) => set(f.name, v)} label={f.label} /> : (
                <Field label={f.label} error={errors[f.name]} hint={f.hint}>
                  {f.type === "textarea" ? <textarea rows={3} className={input} value={form[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} />
                    : f.type === "select" ? <select className={input} value={form[f.name]} onChange={(e) => set(f.name, e.target.value)}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                    : f.type === "image" ? <ImageUploader value={form[f.name]} onChange={(v) => set(f.name, v)} multiple={false} folder={folder} />
                    : <input type={f.type || "text"} min={f.type === "number" ? 0 : undefined} step={f.type === "number" ? "any" : undefined} className={input} value={form[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} />}
                </Field>
              )}
            </div>
          ))}
          <div className="flex gap-3 sm:col-span-2"><button className="btn btn-primary !min-h-11" disabled={saving}>{saving ? <Spinner /> : "Save"}</button><button type="button" onClick={close} className="btn btn-outline !min-h-11">Cancel</button></div>
        </form>
      </Modal>
    </>
  );
}

export const Thumb = ({ src }) => /* eslint-disable-next-line @next/next/no-img-element */ (src ? <img src={src} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-cream" />);
export { Badge };
