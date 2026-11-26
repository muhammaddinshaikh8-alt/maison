"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, AlertCircle, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import { EASE } from "@/components/ui/Motion";

export default function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-8" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.45, ease: EASE }}
            role="status"
            className="pointer-events-auto flex min-w-[260px] max-w-md items-center gap-3 bg-espresso px-5 py-3.5 text-sm text-ivory"
          >
            {t.type === "error" ? <AlertCircle size={16} className="shrink-0 text-champagne" /> : <Check size={16} className="shrink-0 text-champagne" />}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="opacity-60 transition hover:opacity-100">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
