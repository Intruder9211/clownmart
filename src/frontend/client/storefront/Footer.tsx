"use client";
import { Logo } from "@/frontend/shared/Logo";
import Link from "next/link";

const columns: [string, [string, string][]][] = [
  ["Shop", [["/products?category=home-kitchen", "Home & Kitchen"], ["/products?category=fitness", "Fitness Accessories"], ["/products?category=car-bike", "Car & Bike Accessories"], ["/products", "All Products"]]],
  ["Information", [["/about", "About Us"], ["/contact", "Contact Us"], ["/faq", "FAQs"]]],
  ["Customer Support", [["/shipping-policy", "Shipping Policy"], ["/returns-policy", "Return Policy"], ["/privacy", "Privacy Policy"], ["/terms", "Terms & Conditions"]]],
];
// add the real profile links here when the pages exist
const social = [
  ["Instagram", "M4 4h16v16H4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17 7h.01"],
  ["Facebook", "M14 21v-8h3l.5-3H14V8c0-1 .4-2 2-2h1.5V3.2A18 18 0 0 0 15 3c-2.5 0-4 1.5-4 4.2V10H8v3h3v8z"],
  ["YouTube", "M3 7a3 3 0 0 1 3-2h12a3 3 0 0 1 3 2v10a3 3 0 0 1-3 2H6a3 3 0 0 1-3-2zM10 9l5 3-5 3z"],
];

export function Footer() {
  return (
    <footer className="shopfoot">
      <div className="cols">
        <div>
          <div className="brand"><Logo /></div>
          <p>Everyday essentials designed to make life simpler. Discover practical solutions for your home, fitness routine and everyday journeys.</p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <b>{title}</b>
            {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
        ))}
        <div className="social">
          <b>Follow Us</b>
          {social.map(([name, d]) => (
            <span key={name} title="Coming soon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d={d} /></svg>{name}<small>soon</small></span>
          ))}
        </div>
      </div>
      <div className="base">
        <span>© {new Date().getFullYear()} ClownMart</span>
        <button onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button>
      </div>
    </footer>
  );
}
