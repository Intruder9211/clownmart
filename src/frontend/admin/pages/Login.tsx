"use client";
import { Logo } from "@/frontend/shared/Logo";
import { useState, type FormEvent } from "react";
import { api } from "../api";
import { ErrorNote, Field } from "../ui";

export default function Login() {
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/login", "POST", { email: f.get("email"), password: f.get("password") });
      window.location.href = "/admin";
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <div className="login">
      <form className="card" method="post" onSubmit={submit}>
        <div className="brand"><Logo /></div>
        <h1>Admin login</h1>
        <Field label="Email"><input name="email" type="email" required autoFocus /></Field>
        <Field label="Password"><input name="password" type="password" required /></Field>
        <ErrorNote text={error} />
        <button className="btn">Log in</button>
      </form>
    </div>
  );
}
