"use client";

import { useEffect } from "react";
import { useStore } from "./StoreProvider";

// Safety net: guarantees the bag is empty once an order has been confirmed.
export default function ClearCartOnMount() {
  const { clearCart, hydrated } = useStore();
  useEffect(() => {
    if (hydrated) clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);
  return null;
}
