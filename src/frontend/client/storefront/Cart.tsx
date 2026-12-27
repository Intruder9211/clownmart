"use client";
import Link from "next/link";
import { setQuantity, useCartItems } from "./cartStore";
import { price } from "./format";

export default function Cart() {
  const { items, total, loading } = useCartItems();
  if (loading) return <p className="card empty">Loading…</p>;
  if (!items.length) return <div className="card empty"><p>Your cart is empty.</p><Link className="btn" href="/products">Browse products</Link></div>;
  return (
    <>
      <h1>Your cart</h1>
      <div className="checkout">
        <div className="card">
          {items.map(({ productId, quantity, product }) => (
            <div className="line" key={productId}>
              {product.images[0] ? <img src={product.images[0]} alt="" /> : <span className="thumb">{product.name.charAt(0)}</span>}
              <div>
                <Link href={`/products/${productId}`}><b>{product.name}</b></Link>
                <small>{price(product.price)}{!product.inStock && " · out of stock"}</small>
              </div>
              <div className="qty">
                <button aria-label="Less" onClick={() => setQuantity(productId, quantity - 1)}>−</button>
                <span>{quantity}</span>
                <button aria-label="More" onClick={() => setQuantity(productId, quantity + 1)}>+</button>
              </div>
              <b>{price(product.price * quantity)}</b>
              <button className="remove" onClick={() => setQuantity(productId, 0)}>Remove</button>
            </div>
          ))}
        </div>
        <aside className="card summary">
          <p><span>Subtotal</span><b>{price(total)}</b></p>
          <p className="muted">Shipping and coupon are applied to the final total.</p>
          <Link className="btn" href="/checkout">Checkout</Link>
        </aside>
      </div>
    </>
  );
}
