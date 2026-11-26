"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const StoreContext = createContext(null);

const CART_KEY = "maison_cart_v1";
const WISHLIST_KEY = "maison_wishlist_v1";
const COUPON_KEY = "maison_coupon_v1";

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) – state still works in memory */
  }
}

export function StoreProvider({ settings, user, children }) {
  const [hydrated, setHydrated] = useState(false);
  // The cart stores only identifiers + quantity. Prices are always re-quoted by the server.
  const [items, setItems] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  // Hydrate from localStorage on the client only.
  useEffect(() => {
    setItems(readJSON(CART_KEY, []));
    setCouponCode(readJSON(COUPON_KEY, ""));
    setWishlist(readJSON(WISHLIST_KEY, []));
    setHydrated(true);
  }, []);

  // When signed in, merge the guest wishlist with the account wishlist.
  useEffect(() => {
    if (!hydrated || !user) return;
    let cancelled = false;
    (async () => {
      try {
        const local = readJSON(WISHLIST_KEY, []);
        const res = await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ merge: local }),
        });
        const data = await res.json();
        if (!cancelled && data.success) {
          setWishlist(data.ids);
          writeJSON(WISHLIST_KEY, data.ids);
        }
      } catch {
        /* keep local wishlist */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, user]);

  useEffect(() => {
    if (hydrated) writeJSON(CART_KEY, items);
  }, [items, hydrated]);
  useEffect(() => {
    if (hydrated) writeJSON(COUPON_KEY, couponCode);
  }, [couponCode, hydrated]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === CART_KEY) setItems(readJSON(CART_KEY, []));
      if (e.key === WISHLIST_KEY) setWishlist(readJSON(WISHLIST_KEY, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const notify = useCallback((message, type = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const addToCart = useCallback(
    (productId, variantId, quantity = 1, { open = true } = {}) => {
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.variantId === variantId && i.productId === productId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
          return next;
        }
        return [...prev, { productId, variantId, quantity: Math.min(20, quantity) }];
      });
      if (open) setCartOpen(true);
    },
    []
  );
  const updateQuantity = useCallback((variantId, quantity) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.variantId !== variantId)
        : prev.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(20, quantity) } : i))
    );
  }, []);
  const removeFromCart = useCallback((variantId) => setItems((prev) => prev.filter((i) => i.variantId !== variantId)), []);
  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode("");
  }, []);

  const toggleWishlist = useCallback(
    async (productId) => {
      const has = wishlist.includes(productId);
      const next = has ? wishlist.filter((id) => id !== productId) : [...wishlist, productId];
      setWishlist(next);
      writeJSON(WISHLIST_KEY, next);
      notify(has ? "Removed from wishlist" : "Saved to wishlist");
      if (user) {
        try {
          await fetch("/api/wishlist", {
            method: has ? "DELETE" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
        } catch {
          /* local state already updated; will reconcile on next sign-in merge */
        }
      }
    },
    [wishlist, user, notify]
  );

  const cartCount = useMemo(() => items.reduce((n, i) => n + i.quantity, 0), [items]);

  const value = useMemo(
    () => ({
      settings,
      user,
      hydrated,
      items,
      cartCount,
      couponCode,
      setCouponCode,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      toasts,
      notify,
      dismissToast,
    }),
    [settings, user, hydrated, items, cartCount, couponCode, addToCart, updateQuantity, removeFromCart, clearCart, wishlist, toggleWishlist, cartOpen, searchOpen, toasts, notify, dismissToast]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>");
  return ctx;
}
