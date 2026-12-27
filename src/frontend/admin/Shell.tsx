"use client";
import { Logo } from "@/frontend/shared/Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { api, useData } from "./api";

const links = [
  ["/admin", "Dashboard", "▦"],
  ["/admin/orders", "Orders", "🧾"],
  ["/admin/products", "Products", "📦"],
  ["/admin/customers", "Customers", "👥"],
  ["/admin/returns", "Returns", "↩"],
  ["/admin/coupons", "Coupons", "🏷"],
  ["/admin/reviews", "Reviews", "★"],
  ["/admin/staff", "Staff", "🔑"],
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { data: me } = useData<{ name: string; email: string; role: string }>("/me");

  async function logout() {
    await api("/logout", "POST");
    window.location.href = "/admin/login";
  }

  if (!me) return <div className="splash">Loading…</div>;
  return (
    <div className="shell">
      <aside>
        <div className="brand"><Logo /></div>
        <nav>
          {links.filter(([href]) => href !== "/admin/staff" || me.role === "OWNER").map(([href, label, icon]) => (
            <Link key={href} href={href} className={path === href ? "on" : ""}>
              <span aria-hidden>{icon}</span> {label}
            </Link>
          ))}
        </nav>
        <div className="me">
          <b>{me.name}</b>
          <small>{me.email}</small>
          <button onClick={logout}>Log out</button>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
