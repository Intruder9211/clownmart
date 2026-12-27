"use client";
import Link from "next/link";
import { rupees, useData } from "./api";
import { OrderCard } from "./OrderCard";

export default function Overview() {
  const { data: me } = useData("/me");
  const { data: orders, reload } = useData<any[]>("/orders");
  const { data: wishlist } = useData<any[]>("/wishlist");
  const active = orders?.filter((o) => ["PENDING", "CONFIRMED", "SHIPPED"].includes(o.status));
  const spent = orders?.filter((o) => !["CANCELLED", "RETURNED", "PENDING"].includes(o.status)).reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <>
      <section className="hello">
        <h1>Hi {me?.name ?? ""} 👋</h1>
        <p>Your orders, saved items and addresses in one place.</p>
      </section>
      <section className="stats">
        <div className="card stat hero"><span>On the way</span><b>{active?.length ?? "…"}</b></div>
        <div className="card stat"><span>Total orders</span><b>{orders?.length ?? "…"}</b></div>
        <div className="card stat"><span>Total spent</span><b>{spent === undefined ? "…" : rupees(spent)}</b></div>
        <Link href="/account/wishlist" className="card stat"><span>Wishlist</span><b>{wishlist?.length ?? "…"}</b></Link>
      </section>
      <h2>Latest order</h2>
      {orders?.[0] ? <OrderCard order={orders[0]} reload={reload} /> : <p className="card empty">{orders ? "No orders yet." : "Loading…"}</p>}
    </>
  );
}
