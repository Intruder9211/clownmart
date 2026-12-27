"use client";
import { useEffect, useState } from "react";

export type Wish = { id: string; name: string; image: string; price: number | null };
const KEY = "cm_wish";
const CHANGED = "cm-wish-changed";

const read = (): Wish[] => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((w) => typeof w?.id === "string") : [];
  } catch {
    return [];
  }
};

/** Kept in the browser, and copied to the account when the visitor is logged in. */
export function toggleWish(item: Wish) {
  const list = read();
  const had = list.some((w) => w.id === item.id);
  localStorage.setItem(KEY, JSON.stringify(had ? list.filter((w) => w.id !== item.id) : [...list, item].slice(-50)));
  window.dispatchEvent(new Event(CHANGED));
  fetch("/api/client/wishlist", { method: had ? "DELETE" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId: item.id }) }).catch(() => {});
}

export function useWishlist() {
  const [list, setList] = useState<Wish[]>([]);
  useEffect(() => {
    const update = () => setList(read());
    update();
    window.addEventListener(CHANGED, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CHANGED, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return list;
}

export const openPanel = (name: "cart" | "wish" | "quick", detail?: unknown) => window.dispatchEvent(new CustomEvent("cm-open", { detail: { name, detail } }));
