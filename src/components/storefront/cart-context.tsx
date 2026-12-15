"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/types/database";

interface CartContextValue {
  storeSlug: string;
  items: CartItem[];
  favorites: string[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  itemCount: number;
  subtotal: number;
  hydrated: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  storeSlug,
  children,
}: {
  storeSlug: string;
  children: React.ReactNode;
}) {
  const storageKey = `boutiki_cart_${storeSlug}`;
  const favStorageKey = `boutiki_favs_${storeSlug}`;

  const [items, setItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedFavs = localStorage.getItem(favStorageKey);
      if (savedFavs) {
        const parsedFavs = JSON.parse(savedFavs);
        if (Array.isArray(parsedFavs)) setFavorites(parsedFavs);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [storageKey, favStorageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated, storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(favStorageKey, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites, hydrated, favStorageKey]);

  function addItem(incoming: Omit<CartItem, "key">) {
    const key = `${incoming.productId}::${incoming.variantId || "default"}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(99, i.quantity + incoming.quantity) }
            : i
        );
      }
      return [...prev, { ...incoming, key }];
    });
  }

  function updateQuantity(key: string, quantity: number) {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(99, quantity) } : i
      )
    );
  }

  function removeItem(key: string) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  function clearCart() {
    setItems([]);
  }

  function toggleFavorite(productId: string) {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Number(
        items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
      ),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        storeSlug,
        items,
        favorites,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        toggleFavorite,
        itemCount,
        subtotal,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
