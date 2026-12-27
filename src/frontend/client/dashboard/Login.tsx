"use client";
import { Logo } from "@/frontend/shared/Logo";
import { useState, type FormEvent } from "react";
import { api } from "./api";

export default function Login({ google }: { google: boolean }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = new FormData(e.currentTarget).get("code");
    setBusy(true);
    setMessage("");
    try {
      if (!sent) {
        await api("/auth/request", "POST", { email });
        setSent(true);
      } else {
        await api("/auth/verify", "POST", { email, code });
        window.location.href = new URLSearchParams(window.location.search).get("next") === "checkout" ? "/checkout" : "/account";
        return;
      }
    } catch (err) {
      setMessage((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="login">
      <section className="pitch">
        <h2>Your ClownMart account</h2>
        <ul>
          <li>Track every order in one place</li>
          <li>Save addresses for a faster checkout</li>
          <li>Keep a wishlist</li>
          <li>Download invoices and request returns</li>
        </ul>
        <a href="/">← Back to shop</a>
      </section>
      <form className="card" method="post" onSubmit={submit}>
        <div className="brand"><Logo /></div>
        <h1>{sent ? "Check your email" : "Log in or sign up"}</h1>
        {!sent ? (
          <label key="email"><span>Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        ) : (
          <label key="code"><span>6-digit code sent to {email}</span><input name="code" className="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus /></label>
        )}
        {message && <p className="note" role="alert">{message}</p>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : sent ? "Verify and log in" : "Send code"}</button>
        {sent ? (
          <button type="button" className="btn ghost" onClick={() => { setSent(false); setMessage(""); }}>Change email</button>
        ) : google && (
          <a className="btn ghost" href="/api/client/auth/google">Continue with Google</a>
        )}
      </form>
    </div>
  );
}
