"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "./StoreProvider";

// Refreshes the server-rendered list when the wishlist changes client-side (heart toggled / guest items merged).
export default function WishlistLocal({ serverIds }) {
  const { wishlist, hydrated } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    const a = [...wishlist].sort().join(), b = [...serverIds].sort().join();
    if (a !== b) { const t = setTimeout(() => router.refresh(), 600); return () => clearTimeout(t); }
  }, [wishlist, hydrated, serverIds, router]);
  return null;
}
