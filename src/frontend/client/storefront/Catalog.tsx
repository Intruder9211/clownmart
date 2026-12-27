import Link from "next/link";
import { listProducts } from "@/backend/client/catalog";
import { prisma } from "@/backend/shared/db";
import { ProductCard } from "./ProductCard";
import { Cta, Faq, Features, Head, PageHero, perks } from "./Sections";

export default async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["q", "category", "sort", "page"]) if (typeof raw[key] === "string" && raw[key]) query.set(key, raw[key] as string);
  const [products, categories] = await Promise.all([
    listProducts(new URL(`http://shop/?${query}`)),
    prisma.category.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  const page = Math.max(Math.trunc(Number(query.get("page"))) || 1, 1);
  const href = (changes: Record<string, string>) => {
    const next = new URLSearchParams(query);
    next.delete("page");
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    return `/products?${next}`;
  };

  return (
    <>
      <PageHero
        eyebrow="Shop"
        title={query.get("q") ? `Results for “${query.get("q")}”` : categories.find((c) => c.slug === query.get("category"))?.name ?? "All products"}
        text="Practical things for home, fitness and travel. Filter by category or sort by price."
      />
      <div className="filters">
        <Link href={href({ category: "" })} className={query.get("category") ? "" : "on"}>All</Link>
        {categories.map((c) => <Link key={c.id} href={href({ category: c.slug })} className={query.get("category") === c.slug ? "on" : ""}>{c.name}</Link>)}
        <span />
        {[["", "Newest"], ["price_asc", "Price: low"], ["price_desc", "Price: high"]].map(([value, label]) => (
          <Link key={label} href={href({ sort: value })} className={(query.get("sort") ?? "") === value ? "on" : ""}>{label}</Link>
        ))}
      </div>
      {products.length ? (
        <div className="pgrid" data-reveal="items">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <p className="card empty">No products found.</p>
      )}
      <div className="pager">
        {page > 1 && <Link className="btn ghost" href={href({ page: String(page - 1) })}>← Previous</Link>}
        {products.length === 24 && <Link className="btn ghost" href={href({ page: String(page + 1) })}>Next →</Link>}
      </div>
      <Head eyebrow="Good to know" title="Shopping with us" />
      <Features items={perks} />
      <Head eyebrow="Help" title="Before you order" href="/faq" />
      <Faq />
      <Cta title="Cannot find what you need?" text="Tell us what you are looking for." href="/contact" label="Contact us" />
    </>
  );
}
