"use client";
import Link from "next/link";
import { useState } from "react";
import { api, day, rupees, useData } from "../api";
import { Badge, ErrorNote, PageHead, Table } from "../ui";

export default function Dashboard() {
  const { data: s, error, reload } = useData("/summary");
  const { data: orders, reload: reloadOrders } = useData<any[]>("/orders");
  const [note, setNote] = useState("");
  const max = Math.max(1, ...(s?.daily ?? []).map((d: any) => d.total));

  async function sync() {
    setNote("Syncing…");
    try {
      const r = await api("/sync", "POST");
      const problems = [r.AMAZON, r.FLIPKART].flatMap((c: any) => c?.errors ?? (c?.error ? [c.error] : []));
      setNote(r.marketplaces ?? (problems.length ? `Sync problems: ${problems.join("; ")}` : "Sync finished"));
      reload();
      reloadOrders();
    } catch (e) {
      setNote((e as Error).message);
    }
  }

  return (
    <>
      <PageHead title="Dashboard" sub="Your shop at a glance, all four channels together">
        <button className="btn ghost" onClick={sync}>Sync stock</button>
        <Link className="btn" href="/admin/orders">+ Add sale</Link>
      </PageHead>
      <ErrorNote text={error} />
      {note && <p className="note">{note}</p>}

      <section className="stats">
        <div className="card stat hero"><span>Total sales</span><b>{s ? rupees(s.sales) : "…"}</b><small>{s?.orders ?? "…"} live orders</small></div>
        <div className="card stat"><span>Gross profit</span><b>{s ? rupees(s.grossProfit) : "…"}</b><small>before fees, shipping, ads</small></div>
        <div className="card stat"><span>Products</span><b>{s?.products ?? "…"}</b><small>active</small></div>
        <div className="card stat"><span>Low stock</span><b>{s?.lowStock.length ?? "…"}</b><small>need restock</small></div>
      </section>

      <section className="split">
        <div className="card">
          <h2>Sales, last 14 days</h2>
          <div className="bars">
            {s?.daily?.map((d: any) => (
              <div key={d.label} title={`${d.label}: ${rupees(d.total)}`}>
                <i style={{ height: `${(d.total / max) * 100}%` }} />
                <small>{d.label.split(" ")[0]}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>By channel</h2>
          {["WEBSITE", "AMAZON", "FLIPKART", "MEESHO"].map((name) => {
            const c = s?.byChannel?.find((x: any) => x.channel === name);
            const share = c ? (Number(c._sum.total) / Number(s.sales || 1)) * 100 : 0;
            return (
              <div className="channel" key={name}>
                <div><span>{name.toLowerCase()}</span><b>{rupees(c?._sum.total)}</b></div>
                <progress max={100} value={share} />
              </div>
            );
          })}
        </div>
      </section>

      <h2>Recent orders</h2>
      <Table
        heads={["Date", "Channel", "Items", "Total", "Status"]}
        loading={!orders}
        rows={(orders ?? []).slice(0, 6).map((o) => [day(o.createdAt), o.channel.toLowerCase(), o.items.map((i: any) => `${i.name} × ${i.quantity}`).join(", "), rupees(o.total), <Badge key="s" value={o.status} />])}
      />

      {!!s?.lowStock?.length && (
        <>
          <h2>Low stock</h2>
          <Table heads={["SKU", "Product", "Left"]} rows={s.lowStock.map((p: any) => [p.sku, p.name, p.stock])} />
        </>
      )}
    </>
  );
}
