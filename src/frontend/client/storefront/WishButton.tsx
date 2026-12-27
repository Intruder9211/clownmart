"use client";
import { toggleWish, useWishlist, type Wish } from "./wishStore";

export function WishButton({ item, icon }: { item: Wish; icon?: boolean }) {
  const on = useWishlist().some((w) => w.id === item.id);
  return (
    <button type="button" className={icon ? `heart${on ? " on" : ""}` : "btn ghost"} aria-pressed={on} aria-label={`${on ? "Remove" : "Save"} ${item.name} ${on ? "from" : "to"} wishlist`} onClick={() => toggleWish(item)}>
      {on ? "♥" : "♡"}
      {!icon && (on ? " Saved" : " Save to wishlist")}
    </button>
  );
}
