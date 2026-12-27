"use client";
import { useState } from "react";
import { api, day, rupees } from "./api";

const steps = ["CONFIRMED", "SHIPPED", "DELIVERED"];

export function OrderCard({ order, reload }: { order: any; reload: () => void }) {
  const [message, setMessage] = useState("");
  const reached = steps.indexOf(order.status);
  const openReturn = order.returns.find((r: any) => r.status !== "REJECTED");

  async function run(action: () => Promise<unknown>, done: string) {
    try {
      await action();
      setMessage(done);
      reload();
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  async function track() {
    try {
      const t = await api(`/orders/${order.id}/track`);
      const url = t.tracking?.tracking_data?.track_url;
      if (url?.startsWith("https://")) window.open(url, "_blank", "noopener");
      else setMessage(order.awb ? `Courier tracking number: ${order.awb}` : "Not handed to the courier yet");
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  return (
    <article className="card order">
      <header>
        <div>
          <b>{rupees(order.total)}</b>
          <small>{day(order.createdAt)} · {order.paymentMethod === "COD" ? "Cash on delivery" : `Online, ${order.paymentStatus.toLowerCase()}`} · #{order.id.slice(-8)}</small>
        </div>
        <span className={`badge ${order.status.toLowerCase()}`}>{order.status.toLowerCase()}</span>
      </header>

      <ul>
        {order.items.map((i: any) => (
          <li key={i.productId}>
            <span>{i.name} × {i.quantity}</span>
            <span>{rupees(i.price * i.quantity)}</span>
            {order.status === "DELIVERED" && (
              <select
                value=""
                aria-label={`Rate ${i.name}`}
                onChange={(e) => run(() => api(`/products/${i.productId}/reviews`, "POST", { rating: Number(e.target.value) }), "Thanks for rating")}
              >
                <option value="">Rate…</option>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
              </select>
            )}
          </li>
        ))}
        {Number(order.discount) > 0 && <li><span>Coupon discount</span><span>−{rupees(order.discount)}</span></li>}
        {Number(order.shippingFee) > 0 && <li><span>Shipping</span><span>{rupees(order.shippingFee)}</span></li>}
      </ul>

      {reached >= 0 && (
        <ol className="track">
          {steps.map((s, n) => <li key={s} className={n <= reached ? "done" : ""}>{s.toLowerCase()}</li>)}
        </ol>
      )}

      {openReturn && <p className="note">Return {openReturn.status.toLowerCase()}: {openReturn.reason}</p>}
      {message && <p className="note" role="status">{message}</p>}

      <footer>
        {["CONFIRMED", "SHIPPED"].includes(order.status) && <button className="btn ghost" onClick={track}>Track</button>}
        {["SHIPPED", "DELIVERED"].includes(order.status) && <a className="btn ghost" href={`/api/client/orders/${order.id}/invoice`} target="_blank">Invoice</a>}
        {order.status === "DELIVERED" && !openReturn && (
          <button
            className="btn ghost"
            onClick={() => {
              const reason = prompt("Why do you want to return it?");
              if (reason) run(() => api(`/orders/${order.id}/return`, "POST", { reason }), "Return requested");
            }}
          >
            Return
          </button>
        )}
        {["PENDING", "CONFIRMED"].includes(order.status) && (
          <button className="btn danger" onClick={() => confirm("Cancel this order?") && run(() => api(`/orders/${order.id}/cancel`, "POST"), "Order cancelled")}>
            Cancel order
          </button>
        )}
      </footer>
    </article>
  );
}
