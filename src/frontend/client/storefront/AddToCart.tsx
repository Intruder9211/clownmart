"use client";
import { track } from "./Analytics";
import { setQuantity, useCart } from "./cartStore";
import { openPanel } from "./wishStore";

/** A copy of the product picture flies to whichever cart link is on screen. */
function fly(button: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const source = button.closest(".pcard, .product")?.querySelector<HTMLElement>("img");
  const target = [...document.querySelectorAll<HTMLElement>(".cartlink")].find((el) => el.offsetParent || el.getClientRects().length);
  if (!target) return;
  const from = (source ?? button).getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const copy = document.createElement(source ? "img" : "div");
  if (source) (copy as HTMLImageElement).src = (source as HTMLImageElement).src;
  copy.className = "flyer";
  Object.assign(copy.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.append(copy);
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top + to.height / 2 - (from.top + from.height / 2);
  copy.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${x}px, ${y}px) scale(0.08)`, opacity: 0.4 }], { duration: 650, easing: "cubic-bezier(0.5, -0.2, 0.7, 1)" }).onfinish = () => copy.remove();
}

export function AddToCart({ productId, inStock }: { productId: string; inStock: boolean }) {
  const line = useCart()?.find((l) => l.productId === productId);
  if (!inStock) return <button className="btn ghost" disabled>Not available yet</button>;
  if (line) return <button className="btn ghost" onClick={() => openPanel("cart")}>In cart ({line.quantity}) · View</button>;
  return <button className="btn" onClick={(e) => { fly(e.currentTarget); setQuantity(productId, 1); track("add_to_cart", { content_ids: [productId] }); }}>Add to cart</button>;
}
