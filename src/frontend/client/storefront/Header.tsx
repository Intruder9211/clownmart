"use client";
import { Logo } from "@/frontend/shared/Logo";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories, categoryHref, products } from "@/data/products";
import { useCart } from "./cartStore";
import { openPanel, useWishlist } from "./wishStore";

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const icons = {
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.3-4.3",
  heart: "M12 20s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.4-8 11-8 11z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0",
  bag: "M6 8h12l1 13H5L6 8zm3 0V6a3 3 0 0 1 6 0v2",
  menu: "M4 7h16M4 12h16M4 17h16",
};
const inCategory = (slug: string) => products.filter((p) => p.category === slug);

export function Header() {
  const count = useCart()?.reduce((n, l) => n + l.quantity, 0) ?? 0;
  const wished = useWishlist().length;
  const path = usePathname();
  const search = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    search.current?.close();
    menu.current?.close();
  }, [path]);

  const term = q.trim().toLowerCase();
  const matches = term ? products.filter((p) => `${p.name} ${categories.find((c) => c.slug === p.category)!.full}`.toLowerCase().includes(term)) : [];

  return (
    <>
      <p className="announce">Everyday Essentials. Smarter Living.</p>
      <header className="shophead">
        <button className="ic burger" aria-label="Open menu" onClick={() => menu.current?.showModal()}><Icon d={icons.menu} /></button>
        <Link href="/" className="brand"><Logo /></Link>
        <nav aria-label="Main">
          <Link href="/">Home</Link>
          {categories.map((c) => (
            <div className="has-mega" key={c.slug}>
              <Link href={categoryHref(c.slug)}>{c.name}</Link>
              <div className="mega">
                <div><b>{c.full}</b><p>{c.text}</p><Link href={categoryHref(c.slug)}>Shop all →</Link></div>
                <ul>{inCategory(c.slug).map((p) => <li key={p.id}><Link href={`/products?q=${encodeURIComponent(p.name.split(" /")[0])}`}>{p.name}</Link></li>)}</ul>
                <Image src={c.image} alt="" width={240} height={160} />
              </div>
            </div>
          ))}
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="tools">
          <button className="ic" aria-label="Search" onClick={() => search.current?.showModal()}><Icon d={icons.search} /></button>
          <button className="ic" aria-label={`Wishlist, ${wished} items`} onClick={() => openPanel("wish")}><Icon d={icons.heart} />{wished > 0 && <em>{wished}</em>}</button>
          <Link className="ic account" href="/account" aria-label="Account"><Icon d={icons.user} /></Link>
          <button className="ic cartlink" aria-label={`Cart, ${count} items`} onClick={() => openPanel("cart")}><Icon d={icons.bag} />{count > 0 && <em>{count}</em>}</button>
        </div>
      </header>

      <dialog ref={search} className="search-overlay" aria-label="Search" onClick={(e) => e.target === search.current && search.current?.close()}>
        <div className="inner">
          <Form action="/products" role="search">
            <input name="q" type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search organisers, fitness gear, car accessories..." aria-label="Search products" />
            <button type="button" onClick={() => search.current?.close()} aria-label="Close search">✕</button>
          </Form>
          {!!term && (matches.length ? (
            <ul>
              {matches.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <Link href={`/products?q=${encodeURIComponent(p.name.split(" /")[0])}`} onClick={() => search.current?.close()}>
                    <Image src={p.image} alt="" width={48} height={48} unoptimized />
                    <span>{p.name}<small>{categories.find((c) => c.slug === p.category)!.full}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p>No products match “{q}”.</p>)}
        </div>
      </dialog>

      <dialog ref={menu} className="mobile-menu" aria-label="Menu" onClick={(e) => e.target === menu.current && menu.current?.close()}>
        <div className="inner">
          <button onClick={() => menu.current?.close()} aria-label="Close menu">✕</button>
          <Link href="/">Home</Link>
          {categories.map((c) => (
            <details key={c.slug}>
              <summary>{c.name}</summary>
              <Link href={categoryHref(c.slug)}>Shop all</Link>
              {inCategory(c.slug).map((p) => <Link key={p.id} href={`/products?q=${encodeURIComponent(p.name.split(" /")[0])}`}>{p.name}</Link>)}
            </details>
          ))}
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/account">My account</Link>
        </div>
      </dialog>
    </>
  );
}
