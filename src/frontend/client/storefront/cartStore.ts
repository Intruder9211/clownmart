"use client";
import { useEffect, useState } from "react";

export type CartLine = { productId: string; quantity: number };
const KEY = "cm_cart";
const CHANGED = "cm-cart-changed";

// only ids and quantities are kept in the browser; prices always come from the server
export function readCart(): CartLine[] {
  try {
    const lines = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(lines) ? lines.filter((l) => typeof l?.productId === "string" && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines.slice(0, 20)));
  window.dispatchEvent(new Event(CHANGED));
}

export function setQuantity(productId: string, quantity: number) {
  const lines = readCart();
  const q = Math.min(Math.max(quantity, 0), 10);
  const found = lines.find((l) => l.productId === productId);
  if (found) found.quantity = q;
  else lines.push({ productId, quantity: q });
  writeCart(lines.filter((l) => l.quantity > 0));
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>();
  useEffect(() => {
    const update = () => setLines(readCart());
    update();
    window.addEventListener(CHANGED, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CHANGED, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return lines;
}

/** Cart lines joined with current product details. Products no longer sold are dropped. */
export function useCartItems() {
  const lines = useCart();
  const [products, setProducts] = useState<Record<string, any>>({});
  const ids = lines?.map((l) => l.productId).join(",");
  const [loadedFor, setLoadedFor] = useState<string>();

  useEffect(() => {
    if (ids === undefined) return;
    Promise.all(
      ids.split(",").filter(Boolean).map(async (id) => {
        const res = await fetch(`/api/client/products/${encodeURIComponent(id)}`);
        if (res.status === 404) setQuantity(id, 0);
        return res.ok ? [id, await res.json()] : null;
      }),
    ).then((found) => {
      setProducts(Object.fromEntries(found.filter(Boolean) as [string, any][]));
      setLoadedFor(ids);
    });
  }, [ids]);

  const items = lines?.filter((l) => products[l.productId]).map((l) => ({ ...l, product: products[l.productId] })) ?? [];
  const total = items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0);
  return { items, total, loading: lines === undefined || loadedFor !== ids };
}
