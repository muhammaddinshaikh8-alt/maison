"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EASE } from "@/components/ui/Motion";

// Re-mounts on every navigation → smooth, subtle page transition.
export default function Template({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
      {children}
    </motion.div>
  );
}
