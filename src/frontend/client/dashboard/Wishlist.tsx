"use client";
import { api, rupees, useData } from "./api";

export default function Wishlist() {
  const { data, error, reload } = useData<any[]>("/wishlist");
  return (
    <>
      <h1>Wishlist</h1>
      {error && <p className="note">{error}</p>}
      {data && !data.length && <p className="card empty">Nothing saved yet.</p>}
      <div className="tiles">
        {data?.map(({ product: p }) => (
          <div className="card tile" key={p.id}>
            {p.images[0] ? <img src={p.images[0]} alt={p.name} /> : <div className="noimg">{p.name.charAt(0)}</div>}
            <b>{p.name}</b>
            <span>{rupees(p.price)} {Number(p.mrp) > Number(p.price) && <s>{rupees(p.mrp)}</s>}</span>
            <button className="btn ghost" onClick={async () => { await api("/wishlist", "DELETE", { productId: p.id }); reload(); }}>Remove</button>
          </div>
        ))}
      </div>
    </>
  );
}
