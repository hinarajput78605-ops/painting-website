"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Product } from "@/lib/db";
import type { AuthUser } from "@/lib/auth";
import { trackEvent } from "@/lib/analytics";

export interface CartItem {
  id: number;
  slug: string;
  name: string;
  price_pkr: number;
  discount_price_pkr: number | null;
  image: string;
  size_label: string;
  quantity: number;
}

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, qty: number) => void;
  clearCart: () => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  user: AuthUser | null;
  refreshUser: () => Promise<void>;
  showToast: (text: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "solene_cart_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        setCart(JSON.parse(raw));
      }
    } catch {
      // ignore
    }
    setHydrated(true);
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  const addToCart = useCallback(
    (product: Product, qty = 1, openDrawer = true) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: Math.min(20, i.quantity + qty) } : i
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price_pkr: product.price_pkr,
            discount_price_pkr: product.discount_price_pkr,
            image: product.images[0] || "/images/prod-serum.svg",
            size_label: product.size_label,
            quantity: qty,
          },
        ];
      });
      trackEvent("AddToCart", {
        content_name: product.name,
        value: (product.discount_price_pkr ?? product.price_pkr) * qty,
        currency: "PKR",
      });
      showToast(`Added ${product.name} to your bag`);
      if (openDrawer) setIsCartOpen(true);
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((i) => i.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.id === productId ? { ...i, quantity: Math.min(20, qty) } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + (item.discount_price_pkr ?? item.price_pkr) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        quickViewProduct,
        setQuickViewProduct,
        user,
        refreshUser,
        showToast,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-24 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="bg-[#23201E] text-[#FAF8F5] text-sm px-4 py-3 rounded-xl shadow-lg border border-[#C8A96A]/40 animate-fade-up"
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
