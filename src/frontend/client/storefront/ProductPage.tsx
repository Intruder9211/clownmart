import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/backend/client/catalog";
import { AddToCart } from "./AddToCart";
import { off, price } from "./format";
import { WishButton } from "./WishButton";
import { Cta, Faq, Features, Head, perks, Picks } from "./Sections";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const product = await getProduct((await params).id);
  if (!product) notFound();
  const discount = off(product.mrp, product.price);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href={`/products?category=${product.category.slug}`}>{product.category.name}</Link> / <span>{product.name}</span>
      </nav>
      <div className="product">
        <div className="gallery">
          {product.images.length ? product.images.map((src) => <img key={src} src={src} alt={product.name} />) : <div className="pimg"><span>{product.name.charAt(0)}</span></div>}
        </div>
        <div className="info">
          <small>{product.category.name}</small>
          <h1>{product.name}</h1>
          {product.reviewCount > 0 && <p>★ {product.rating?.toFixed(1)} · {product.reviewCount} review(s)</p>}
          <p className="bigprice">{price(product.price)} {discount > 0 && <><s>{price(product.mrp)}</s> <em>{discount}% off</em></>}</p>
          <p className="muted">MRP includes all taxes</p>
          <AddToCart productId={product.id} inStock={product.inStock} />
          <WishButton item={{ id: product.id, name: product.name, image: product.images[0] ?? "", price: Number(product.price) }} />
          <p className="desc">{product.description}</p>
          <details className="card" open><summary>Delivery</summary><p>Track your parcel from My orders. See the <Link href="/shipping-policy">shipping policy</Link>.</p></details>
          <details className="card"><summary>Returns</summary><p>Request a return from My orders after delivery. See the <Link href="/returns-policy">returns policy</Link>.</p></details>
        </div>
      </div>
      <Head eyebrow="Reviews" title="What buyers say" />
      {product.reviews.length ? (
        product.reviews.map((r, i) => (
          <div className="card review" key={i}>
            <b>{"★".repeat(r.rating)}</b> <span className="muted">{r.customer.name.split("@")[0].split(" ")[0]}</span>
            {r.comment && <p>{r.comment}</p>}
          </div>
        ))
      ) : (
        <p className="card empty">No reviews yet for this product.</p>
      )}
      <Picks category={product.category.slug} skip={product.id} title="More from this category" />
      <Head eyebrow="Good to know" title="Shopping with us" />
      <Features items={perks} />
      <Head eyebrow="Help" title="Common questions" href="/faq" />
      <Faq />
      <Cta />
    </>
  );
}
