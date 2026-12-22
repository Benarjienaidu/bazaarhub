"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import type { CartItem, Order } from "@/lib/types";

type Toast = {
  id: number;
  message: string;
  tone: "success" | "info";
};

type CartContextValue = {
  items: CartItem[];
  wishlist: string[];
  recentOrders: Order[];
  totalCount: number;
  subtotal: number;
  mrpTotal: number;
  hydrated: boolean;
  addItem: (item: Omit<CartItem, "key" | "quantity">, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  saveLocalOrder: (order: Order) => void;
  showToast: (message: string, tone?: "success" | "info") => void;
};

const STORAGE_CART = "bazaarhub_cart_v1";
const STORAGE_WISHLIST = "bazaarhub_wishlist_v1";
const STORAGE_ORDERS = "bazaarhub_orders_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_CART);
      const savedWish = localStorage.getItem(STORAGE_WISHLIST);
      const savedOrders = localStorage.getItem(STORAGE_ORDERS);
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
      if (savedOrders) setRecentOrders(JSON.parse(savedOrders));
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_ORDERS, JSON.stringify(recentOrders));
    } catch {
      // ignore
    }
  }, [recentOrders, hydrated]);

  const showToast = useCallback(
    (message: string, tone: "success" | "info" = "success") => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 2800);
    },
    []
  );

  const addItem = useCallback(
    (item: Omit<CartItem, "key" | "quantity">, qty = 1) => {
      const key = `${item.productId}::${item.variantId ?? "default"}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(item.stock || 99, existing.quantity + qty);
          return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          { ...item, key, quantity: Math.max(1, Math.min(item.stock || 99, qty)) },
        ];
      });
      showToast(`Added "${item.title}" to cart`);
    },
    [showToast]
  );

  const updateQty = useCallback((key: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(i.stock || 99, qty) } : i
      );
    });
  }, []);

  const removeItem = useCallback(
    (key: string) => {
      setItems((prev) => prev.filter((i) => i.key !== key));
      showToast("Removed item from cart", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(
          exists ? "Removed from wishlist" : "Saved to wishlist",
          exists ? "info" : "success"
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const saveLocalOrder = useCallback((order: Order) => {
    setRecentOrders((prev) => [
      order,
      ...prev.filter((o) => o.id !== order.id).slice(0, 19),
    ]);
  }, []);

  const { totalCount, subtotal, mrpTotal } = useMemo(() => {
    return items.reduce(
      (acc, i) => {
        acc.totalCount += i.quantity;
        acc.subtotal += i.price * i.quantity;
        acc.mrpTotal += i.mrp * i.quantity;
        return acc;
      },
      { totalCount: 0, subtotal: 0, mrpTotal: 0 }
    );
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      wishlist,
      recentOrders,
      totalCount,
      subtotal,
      mrpTotal,
      hydrated,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveLocalOrder,
      showToast,
    }),
    [
      items,
      wishlist,
      recentOrders,
      totalCount,
      subtotal,
      mrpTotal,
      hydrated,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveLocalOrder,
      showToast,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          {toast.tone === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-sky-400" />
          )}
          <span className="max-w-xs truncate">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 text-slate-400 hover:text-white"
            aria-label="Close notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
