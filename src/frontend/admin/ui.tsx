"use client";
import { useState, type FormEvent, type ReactNode } from "react";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <header className="head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="row">{children}</div>
    </header>
  );
}

export function Table({ heads, rows, empty = "Nothing here yet", loading }: { heads: string[]; rows: ReactNode[][]; empty?: string; loading?: boolean }) {
  return (
    <div className="card scroll">
      <table>
        <thead>
          <tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={heads.length} className="muted center">{loading ? "Loading…" : empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export const Badge = ({ value }: { value: string }) => <span className={`badge ${value.toLowerCase()}`}>{value.toLowerCase()}</span>;
export const ErrorNote = ({ text }: { text: string }) => (text ? <p className="error">{text}</p> : null);

export function Modal({ title, onClose, onSubmit, children }: { title: string; onClose: () => void; onSubmit: (data: FormData) => Promise<unknown>; children: ReactNode }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit(new FormData(e.currentTarget));
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  return (
    <div className="overlay">
      <form className="modal card" onSubmit={submit}>
        <h2>{title}</h2>
        {children}
        <ErrorNote text={error} />
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
