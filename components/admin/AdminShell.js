"use client";

import { createContext, useCallback, useContext, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, Tags, ShoppingBag, Users, TicketPercent, Boxes, LayoutTemplate, Mail, MessageSquare, Settings, Menu, X, ExternalLink, LogOut } from "lucide-react";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/content", label: "Content", icon: LayoutTemplate },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminShell({ user, storeName, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = "success") => {
    const id = Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Admin">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded px-3 py-2.5 text-sm transition ${active ? "bg-ivory/10 text-ivory" : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory"}`}>
            <Icon size={18} strokeWidth={1.5} /> {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <ToastCtx.Provider value={toast}>
      <div className="min-h-screen bg-cream/60 lg:grid lg:grid-cols-[250px_1fr]">
        <aside className="no-print sticky top-0 hidden h-screen flex-col bg-espresso lg:flex">
          <div className="border-b border-ivory/10 px-6 py-6"><p className="font-serif text-2xl uppercase tracking-[0.12em] text-ivory">{storeName}</p><p className="eyebrow !text-ivory/50">Admin</p></div>
          {nav}
          <div className="space-y-1 border-t border-ivory/10 p-4 text-sm text-ivory/70">
            <Link href="/" target="_blank" className="flex items-center gap-2 px-2 py-1.5 hover:text-ivory"><ExternalLink size={15} /> View store</Link>
            <button onClick={logout} className="flex items-center gap-2 px-2 py-1.5 hover:text-ivory"><LogOut size={15} /> Sign out</button>
            <p className="truncate px-2 pt-2 text-xs text-ivory/40">{user.email}</p>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-beige bg-ivory px-4 py-3 lg:hidden">
            <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-1"><Menu size={22} /></button>
            <span className="font-serif text-xl uppercase tracking-[0.1em]">{storeName}</span>
            <span className="w-6" />
          </div>
          {open && (
            <div className="fixed inset-0 z-40 lg:hidden">
              <div className="absolute inset-0 bg-espresso/50" onClick={() => setOpen(false)} />
              <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-espresso">
                <div className="flex items-center justify-between px-6 py-5"><p className="font-serif text-xl uppercase text-ivory">{storeName}</p><button onClick={() => setOpen(false)} aria-label="Close menu" className="text-ivory"><X size={20} /></button></div>
                {nav}
                <button onClick={logout} className="m-4 flex items-center gap-2 text-sm text-ivory/70"><LogOut size={15} /> Sign out</button>
              </aside>
            </div>
          )}
          <main className="p-4 md:p-8 xl:p-10">{children}</main>
        </div>
      </div>

      <div className="no-print pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => <div key={t.id} role="status" className={`pointer-events-auto rounded px-4 py-3 text-sm text-ivory shadow ${t.type === "error" ? "bg-danger" : "bg-espresso"}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
