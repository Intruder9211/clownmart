"use client";
import { useState } from "react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"" | "ok" | "bad">("");
  return (
    <section className="news bleed">
      <h2>Stay in the Loop.</h2>
      <p>Get updates on new arrivals, everyday essentials and special offers.</p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
          setState(ok ? "ok" : "bad");
          if (ok) setEmail("");
        }}
      >
        <input type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setState(""); }} placeholder="Enter your email address" aria-label="Email address" aria-invalid={state === "bad"} />
        <button className="btn gold">Subscribe</button>
      </form>
      <p role="status" className={state}>
        {state === "ok" ? "Thank you. This is a preview, so your email has not been saved yet." : state === "bad" ? "Please enter a valid email address." : "Your inbox deserves only useful updates."}
      </p>
    </section>
  );
}
