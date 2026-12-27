"use client";
import { useState, type FormEvent } from "react";
import { api, useData } from "./api";

const fields = [
  ["name", "Full name", "name"],
  ["phone", "Mobile (10 digits)", "tel-national"],
  ["line", "House, street, area", "street-address"],
  ["city", "City", "address-level2"],
  ["state", "State", "address-level1"],
  ["pincode", "Pincode", "postal-code"],
];

export default function Addresses() {
  const { data, reload } = useData<any[]>("/addresses");
  const [message, setMessage] = useState("");

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api("/addresses", "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage("Address saved");
      reload();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <>
      <h1>Addresses</h1>
      <div className="tiles">
        {data?.map((a) => (
          <div className="card tile" key={a.id}>
            <b>{a.name}</b>
            <span>{a.line}, {a.city}, {a.state} {a.pincode}</span>
            <span>{a.phone}</span>
            <button className="btn ghost" onClick={async () => { if (confirm("Delete this address?")) { await api(`/addresses/${a.id}`, "DELETE"); reload(); } }}>Delete</button>
          </div>
        ))}
      </div>
      <form className="card form" onSubmit={add}>
        <h2>Add new address</h2>
        <div className="grid">
          {fields.map(([name, label, auto]) => (
            <label key={name}><span>{label}</span><input name={name} autoComplete={auto} required /></label>
          ))}
        </div>
        {message && <p className="note" role="status">{message}</p>}
        <button className="btn">Save address</button>
      </form>
    </>
  );
}
