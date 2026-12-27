import Link from "next/link";
import { listProducts } from "@/backend/client/catalog";
import { ProductCard } from "./ProductCard";

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <section className="pagehero">
      <span>{eyebrow}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </section>
  );
}

export function Head({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="sechead" data-reveal>
      <div><span>{eyebrow}</span><h2>{title}</h2></div>
      {href && <Link href={href}>View all →</Link>}
    </div>
  );
}

export function Features({ items }: { items: [string, string, string][] }) {
  return (
    <div className="features" data-reveal="items">
      {items.map(([icon, title, text]) => <div key={title} className="card"><i aria-hidden>{icon}</i><h3>{title}</h3><p>{text}</p></div>)}
    </div>
  );
}

export const perks: [string, string, string][] = [
  ["💵", "Cash on delivery", "Pay when the parcel reaches your door."],
  ["📦", "Order tracking", "Follow each order from your account."],
  ["↩", "Easy return requests", "Raise a return online after delivery."],
  ["🧾", "GST invoice", "Download the bill for your order from your account."],
];

export function Steps() {
  const steps = [
    ["Choose", "Browse by category or search, and add products to your cart."],
    ["Check out", "Log in with your email, save an address and pick how to pay."],
    ["We ship", "Your order is packed and handed to the courier."],
    ["Receive", "Track it from My orders until it reaches you."],
  ];
  return (
    <>
      <Head eyebrow="How it works" title="Four steps from cart to door" />
      <ol className="steps" data-reveal="items">
        {steps.map(([title, text], i) => <li key={title} className="card"><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></li>)}
      </ol>
    </>
  );
}

export const commonQuestions: [string, string][] = [
  ["How do I track my order?", "Log in and open My orders."],
  ["Can I cancel my order?", "Yes, from My orders, until it is shipped."],
  ["How do I return a product?", "After delivery, open My orders, choose the order and press Return."],
  ["Do I need an account?", "Yes. Logging in with a code sent to your email is enough, and it keeps your orders and addresses together."],
];

export function Faq({ items = commonQuestions }: { items?: [string, string][] }) {
  return (
    <div className="faq" data-reveal="items">
      {items.map(([q, a]) => <details key={q} className="card"><summary>{q}</summary><p>{a}</p></details>)}
    </div>
  );
}

export function Cta({ title = "Find something useful today", text = "Home, fitness and travel finds in one place.", href = "/products", label = "Shop all products" }) {
  return (
    <section className="cta" data-reveal>
      <div><h2>{title}</h2><p>{text}</p></div>
      <Link href={href} className="btn">{label}</Link>
    </section>
  );
}

export async function Picks({ title = "You may also like", category, skip }: { title?: string; category?: string; skip?: string }) {
  const all = await listProducts(new URL(`http://shop/${category ? `?category=${category}` : ""}`));
  const products = all.filter((p) => p.id !== skip).slice(0, 4);
  if (!products.length) return null;
  return (
    <>
      <Head eyebrow="Picked for you" title={title} href="/products" />
      <div className="pgrid" data-reveal="items">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </>
  );
}
