"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CartItem } from "@/lib/types";
const Context = createContext<{
  items: CartItem[];
  setItems: (v: CartItem[]) => void;
  loaded: boolean;
}>({ items: [], setItems: () => {}, loaded: false });
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, update] = useState<CartItem[]>([]),
    [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem("stationary-cart") || "[]");
      if (Array.isArray(data))
        update(
          data.filter(
            (x) =>
              typeof x.skuId === "string" &&
              Number.isInteger(x.quantity) &&
              x.quantity > 0 &&
              Number.isFinite(x.price),
          ),
        );
    } catch {}
    setLoaded(true);
  }, []);
  const setItems = useCallback((v: CartItem[]) => {
    update(v);
    try {
      localStorage.setItem("stationary-cart", JSON.stringify(v));
    } catch {}
  }, []);
  return <Context.Provider value={{ items, setItems, loaded }}>{children}</Context.Provider>;
}
export const useCart = () => useContext(Context);
