"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { track } from "./Analytics";
import { useCartItems, writeCart } from "./cartStore";
import { price } from "./format";

async function api(path: string, body?: unknown) {
  const res = await fetch(`/api/client${path}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) window.location.href = "/login?next=checkout";
  if (!res.ok) throw new Error(data.details?.[0] ? `Please check: ${data.details[0].path.join(".")}` : data.error || "Something went wrong");
  return data;
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if ((window as any).Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not open the payment window"));
    document.body.appendChild(script);
  });
}

const fields = [
  ["name", "Full name", "name"], ["phone", "Mobile (10 digits)", "tel-national"], ["line", "House, street, area", "street-address"],
  ["city", "City", "address-level2"], ["state", "State", "address-level1"], ["pincode", "Pincode", "postal-code"],
];

export default function Checkout({ onlinePayment, whatsappEnabled }: { onlinePayment: boolean; whatsappEnabled: boolean }) {
  const { items, total, loading } = useCartItems();
  const [addresses, setAddresses] = useState<any[]>();
  const [addressId, setAddressId] = useState("");
  const [method, setMethod] = useState(onlinePayment ? "PREPAID" : "COD");
  const [coupon, setCoupon] = useState("");
  const [whatsapp, setWhatsapp] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<any>(null);

  useEffect(() => {
    api("/addresses").then((list) => {
      setAddresses(list);
      setAddressId(list[0]?.id ?? "");
    }).catch((e) => setMessage(e.message));
  }, []);

  async function addAddress(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const saved = await api("/addresses", Object.fromEntries(new FormData(e.currentTarget)));
      setAddresses([...(addresses ?? []), saved]);
      setAddressId(saved.id);
      setMessage("");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function order() {
    setBusy(true);
    setMessage("");
    try {
      if (method === "PREPAID") await loadRazorpay();
      const created = await api("/orders", {
        addressId,
        paymentMethod: method,
        couponCode: coupon.trim() || undefined,
        whatsapp,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      writeCart([]);
      track("purchase", { value: Number(created.total), currency: "INR" });
      if (method === "COD") return setPlaced(created);
      new (window as any).Razorpay({
        key: created.razorpayKeyId,
        order_id: created.razorpayOrderId,
        name: "ClownMart",
        handler: async (response: unknown) => {
          await api("/payments/verify", response).catch(() => {});
          window.location.href = "/account/orders";
        },
        modal: { ondismiss: () => (window.location.href = "/account/orders") },
      }).open();
    } catch (err) {
      setMessage((err as Error).message);
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <div className="card empty">
        <h1>Order placed 🎉</h1>
        <p>{price(placed.total)}, to be paid on delivery. Order #{placed.id.slice(-8)}</p>
        <Link className="btn" href="/account/orders">View my orders</Link>
      </div>
    );
  }
  if (loading || !addresses) return <p className="card empty">{message || "Loading…"}</p>;
  if (!items.length) return <div className="card empty"><p>Your cart is empty.</p><Link className="btn" href="/products">Browse products</Link></div>;

  return (
    <>
      <h1>Checkout</h1>
      <div className="checkout">
        <div>
          <section className="card">
            <h2>Delivery address</h2>
            {addresses.map((a) => (
              <label className="choice" key={a.id}>
                <input type="radio" name="address" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                <span><b>{a.name}</b> {a.phone}<br />{a.line}, {a.city}, {a.state} {a.pincode}</span>
              </label>
            ))}
            <details open={!addresses.length}>
              <summary>Add a new address</summary>
              <form className="form" onSubmit={addAddress}>
                <div className="grid">
                  {fields.map(([name, label, auto]) => <label key={name}><span>{label}</span><input name={name} autoComplete={auto} required /></label>)}
                </div>
                <button className="btn ghost">Save address</button>
              </form>
            </details>
          </section>
          <section className="card">
            <h2>Payment</h2>
            {onlinePayment && (
              <label className="choice"><input type="radio" checked={method === "PREPAID"} onChange={() => setMethod("PREPAID")} /><span><b>Pay online</b><br />UPI, card, net banking</span></label>
            )}
            <label className="choice"><input type="radio" checked={method === "COD"} onChange={() => setMethod("COD")} /><span><b>Cash on delivery</b></span></label>
          </section>
        </div>
        <aside className="card summary">
          {items.map((i) => <p key={i.productId}><span>{i.product.name} × {i.quantity}</span><span>{price(i.product.price * i.quantity)}</span></p>)}
          <p><span>Subtotal</span><b>{price(total)}</b></p>
          <input placeholder="Coupon code" aria-label="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
          {whatsappEnabled && (
            <label className="check"><input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} /> Send order updates on WhatsApp</label>
          )}
          {message && <p className="note" role="alert">{message}</p>}
          <button className="btn" disabled={busy || !addressId} onClick={order}>{busy ? "Please wait…" : "Place order"}</button>
          {!addressId && <p className="muted">Save an address to continue.</p>}
        </aside>
      </div>
    </>
  );
}
