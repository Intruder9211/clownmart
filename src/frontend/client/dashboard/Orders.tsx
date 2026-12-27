"use client";
import { useData } from "./api";
import { OrderCard } from "./OrderCard";

export default function Orders() {
  const { data: orders, error, reload } = useData<any[]>("/orders");
  return (
    <>
      <h1>My orders</h1>
      {error && <p className="note">{error}</p>}
      {!orders && !error && <p className="card empty">Loading…</p>}
      {orders && !orders.length && <p className="card empty">No orders yet.</p>}
      {orders?.map((o) => <OrderCard key={o.id} order={o} reload={reload} />)}
    </>
  );
}
