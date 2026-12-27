"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { track } from "./Analytics";
import { readCart, setQuantity, useCartItems } from "./cartStore";
import { price } from "./format";
import { toggleWish, useWishlist } from "./wishStore";

const Pic = ({ src, size }: { src?: string; size: number }) =>
  src ? <Image src={src} alt="" width={size} height={size} unoptimized={src.endsWith(".svg")} /> : <span className="thumb" />;

/** Cart drawer, wishlist drawer and quick view. <dialog> gives focus trapping and Escape for free. */
export function Overlays() {
  const ref = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<{ name: string; detail?: any }>({ name: "" });
  const [qty, setQty] = useState(1);
  const { items, total, loading } = useCartItems();
  const wishes = useWishlist();
  const path = usePathname();
  const close = () => ref.current?.close();

  useEffect(() => {
    const open = (e: Event) => {
      setPanel((e as CustomEvent).detail);
      setQty(1);
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener("cm-open", open);
    return () => window.removeEventListener("cm-open", open);
  }, []);
  useEffect(() => ref.current?.close(), [path]);

  const p = panel.detail;
  const title = panel.name === "cart" ? "Your cart" : panel.name === "wish" ? "Your wishlist" : p?.name;
  return (
    <dialog ref={ref} className={panel.name === "quick" ? "modal" : "drawer"} aria-label={title} onClick={(e) => e.target === ref.current && close()}>
      <div className="inner">
        <header><h2>{title}</h2><button type="button" onClick={close} aria-label="Close">✕</button></header>

        {panel.name === "cart" && (
          loading ? <p>Loading…</p> : !items.length ? (
            <div className="nothing"><p>Your cart is empty.</p><Link className="btn" href="/products">Browse products</Link></div>
          ) : (
            <>
              <ul>
                {items.map(({ productId, quantity, product }) => (
                  <li key={productId}>
                    <Pic src={product.images[0]} size={64} />
                    <div>
                      <b>{product.name}</b>
                      <span>{price(product.price)}</span>
                      <div className="qty">
                        <button aria-label="Less" onClick={() => setQuantity(productId, quantity - 1)}>−</button>
                        <span>{quantity}</span>
                        <button aria-label="More" onClick={() => setQuantity(productId, quantity + 1)}>+</button>
                      </div>
                    </div>
                    <button className="remove" onClick={() => setQuantity(productId, 0)}>Remove</button>
                  </li>
                ))}
              </ul>
              <p className="total"><span>Subtotal</span><b>{price(total)}</b></p>
              <Link className="btn" href="/checkout">Checkout</Link>
              <Link className="btn ghost" href="/cart">View cart</Link>
            </>
          )
        )}

        {panel.name === "wish" && (
          !wishes.length ? (
            <div className="nothing"><p>Tap the heart on a product to save it here.</p><Link className="btn" href="/products">Browse products</Link></div>
          ) : (
            <ul>
              {wishes.map((w) => (
                <li key={w.id}>
                  <Pic src={w.image} size={64} />
                  <div><b>{w.name}</b><span>{w.price === null ? "Price coming soon" : price(w.price)}</span></div>
                  <button className="remove" onClick={() => toggleWish(w)}>Remove</button>
                </li>
              ))}
            </ul>
          )
        )}

        {panel.name === "quick" && p && (
          <div className="quickview">
            <Pic src={p.images[0]} size={420} />
            <div>
              <span className="kind">{p.category.name}</span>
              <p>{p.description}</p>
              <p className="bigprice">{p.price === null ? "Price coming soon" : price(p.price)}</p>
              {p.inStock && (
                <>
                  <div className="qty">
                    <button aria-label="Less" onClick={() => setQty(Math.max(qty - 1, 1))}>−</button>
                    <span>{qty}</span>
                    <button aria-label="More" onClick={() => setQty(Math.min(qty + 1, 10))}>+</button>
                  </div>
                  <button
                    className="btn"
                    onClick={() => {
                      setQuantity(p.id, (readCart().find((l) => l.productId === p.id)?.quantity ?? 0) + qty);
                      track("add_to_cart", { content_ids: [p.id] });
                      setPanel({ name: "cart" });
                    }}
                  >
                    Add to cart
                  </button>
                </>
              )}
              {p.price !== null && <Link href={`/products/${p.id}`}>View full details →</Link>}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
