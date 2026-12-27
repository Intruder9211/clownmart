"use client";
import { useState } from "react";
import { api, day, rupees, useData } from "../api";
import { Badge, ErrorNote, Field, Modal, PageHead, Table } from "../ui";

const next: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  RETURNED: [],
};

export default function Orders() {
  const [channel, setChannel] = useState("");
  const { data: orders, error, reload } = useData<any[]>(channel ? `/orders?channel=${channel}` : "/orders");
  const { data: products } = useData<any[]>("/products");
  const [adding, setAdding] = useState(false);
  const [ship, setShip] = useState<any>(null);
  const [back, setBack] = useState<any>(null);
  const [problem, setProblem] = useState("");

  async function move(id: string, status: string) {
    if (!status || !confirm(status === "CANCELLED" ? "Cancel this order? Any online payment is refunded to the customer." : `Change this order to ${status.toLowerCase()}?`)) return;
    try {
      await api(`/orders/${id}`, "PATCH", { status });
      setProblem("");
      reload();
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  return (
    <>
      <PageHead title="Orders" sub="Sales from your website and marketplaces">
        <select value={channel} onChange={(e) => setChannel(e.target.value)} aria-label="Channel">
          <option value="">All channels</option>
          {["WEBSITE", "AMAZON", "FLIPKART", "MEESHO"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn" onClick={() => setAdding(true)}>+ Add sale</button>
      </PageHead>
      <ErrorNote text={error || problem} />
      <Table
        heads={["Date", "Channel", "Items", "Total", "Payment", "Status", ""]}
        loading={!orders}
        rows={(orders ?? []).map((o) => [
          day(o.createdAt),
          o.channel.toLowerCase(),
          <div key="i">{o.items.map((i: any) => `${i.name} × ${i.quantity}`).join(", ")}<small className="muted block">{o.customer?.email ?? o.externalId}</small></div>,
          rupees(o.total),
          `${o.paymentMethod.toLowerCase()} · ${o.paymentStatus.toLowerCase()}`,
          <Badge key="s" value={o.status} />,
          <div key="a" className="row end">
            {o.status === "CANCELLED" && o.paymentStatus === "PAID" && (
              <button className="link" onClick={async () => { if (!confirm("Send the money back to the customer?")) return; try { await api(`/orders/${o.id}/refund`, "POST"); setProblem(""); reload(); } catch (e) { setProblem((e as Error).message); } }}>Refund</button>
            )}
            {o.channel === "WEBSITE" && o.status === "CONFIRMED" && !o.awb && <button className="link" onClick={() => setShip(o)}>Ship</button>}
            {o.channel === "WEBSITE" && ["SHIPPED", "DELIVERED"].includes(o.status) && <a className="link" href={`/api/admin/orders/${o.id}/invoice`} target="_blank">Invoice</a>}
            {["SHIPPED", "DELIVERED"].includes(o.status) && <button className="link" onClick={() => setBack(o)}>Return</button>}
            {!!next[o.status].length && (
              <select value="" onChange={(e) => move(o.id, e.target.value)} aria-label="Change status">
                <option value="">Change…</option>
                {next[o.status].map((s) => <option key={s} value={s}>{s.toLowerCase()}</option>)}
              </select>
            )}
          </div>,
        ])}
      />

      {adding && (
        <Modal
          title="Add a marketplace sale"
          onClose={() => setAdding(false)}
          onSubmit={async (f) => {
            await api("/orders", "POST", {
              channel: f.get("channel"),
              externalId: f.get("externalId") || undefined,
              paymentMethod: "MARKETPLACE",
              items: [{ productId: f.get("productId"), quantity: Number(f.get("quantity")), price: f.get("price") ? Number(f.get("price")) : undefined }],
            });
            reload();
          }}
        >
          <Field label="Channel">
            <select name="channel" defaultValue="MEESHO">{["MEESHO", "AMAZON", "FLIPKART"].map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <Field label="Product">
            <select name="productId">{products?.map((p) => <option key={p.id} value={p.id}>{p.name} (stock {p.stock})</option>)}</select>
          </Field>
          <Field label="Quantity"><input name="quantity" type="number" min={1} defaultValue={1} required /></Field>
          <Field label="Sale price per piece ₹ (blank = shop price)"><input name="price" type="number" step="0.01" min={0} /></Field>
          <Field label="Marketplace order ID"><input name="externalId" /></Field>
        </Modal>
      )}

      {ship && (
        <Modal
          title="Ship with Shiprocket"
          onClose={() => setShip(null)}
          onSubmit={async (f) => {
            await api(`/orders/${ship.id}/ship`, "POST", Object.fromEntries(["length", "breadth", "height", "weight"].map((k) => [k, Number(f.get(k))])));
            reload();
          }}
        >
          <div className="grid">
            {[["length", "Length cm"], ["breadth", "Breadth cm"], ["height", "Height cm"], ["weight", "Weight kg"]].map(([name, label]) => (
              <Field key={name} label={label}><input name={name} type="number" step="0.01" min={0.01} required /></Field>
            ))}
          </div>
        </Modal>
      )}

      {back && (
        <Modal title="Open a return" onClose={() => setBack(null)} onSubmit={async (f) => { await api("/returns", "POST", { orderId: back.id, reason: f.get("reason") }); }}>
          <Field label="Reason"><input name="reason" required minLength={3} /></Field>
        </Modal>
      )}
    </>
  );
}
