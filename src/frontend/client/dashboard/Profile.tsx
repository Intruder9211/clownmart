"use client";
import { useState, type FormEvent } from "react";
import { api, useData } from "./api";

export default function Profile() {
  const { data: me, reload } = useData("/me");
  const [message, setMessage] = useState("");

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/me", "PATCH", { name: f.get("name"), phone: f.get("phone") || undefined });
      setMessage("Saved");
      reload();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  if (!me) return <p className="card empty">Loading…</p>;
  return (
    <>
      <h1>Profile</h1>
      <form className="card form" onSubmit={save}>
        <div className="grid">
          <label><span>Name</span><input name="name" defaultValue={me.name} required minLength={2} /></label>
          <label><span>Mobile</span><input name="phone" defaultValue={me.phone ?? ""} pattern="[6-9][0-9]{9}" /></label>
          <label><span>Email</span><input value={me.email ?? ""} disabled /></label>
        </div>
        {message && <p className="note" role="status">{message}</p>}
        <button className="btn">Save changes</button>
      </form>
    </>
  );
}
