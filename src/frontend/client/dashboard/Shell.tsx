"use client";
import { Logo } from "@/frontend/shared/Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { api, useData } from "./api";

const tabs = [
  ["/account", "Overview"],
  ["/account/orders", "My orders"],
  ["/account/wishlist", "Wishlist"],
  ["/account/addresses", "Addresses"],
  ["/account/profile", "Profile"],
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { data: me } = useData<{ name: string; email: string }>("/me");

  async function logout() {
    await api("/logout", "POST");
    window.location.href = "/login";
  }

  if (!me) return <div className="splash">Loading…</div>;
  return (
    <>
      <header className="top">
        <Link href="/" className="brand"><Logo /></Link>
        <div className="who">
          <span className="avatar">{me.name.charAt(0).toUpperCase()}</span>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </header>
      <div className="wrap">
        <nav className="tabs">
          {tabs.map(([href, label]) => (
            <Link key={href} href={href} className={path === href ? "on" : ""}>{label}</Link>
          ))}
        </nav>
        {children}
      </div>
    </>
  );
}
