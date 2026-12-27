"use client";
import Image from "next/image";
import Link from "next/link";
import { AddToCart } from "./AddToCart";
import { off, price } from "./format";
import { openPanel } from "./wishStore";
import { WishButton } from "./WishButton";

export function ProductCard({ product }: { product: any }) {
  const known = product.price !== null;
  const discount = known ? off(product.mrp, product.price) : 0;
  const image: string | undefined = product.images[0];
  const sample = image?.endsWith(".svg");
  const href = known ? `/products/${product.id}` : `/products?q=${encodeURIComponent(product.name)}`;
  return (
    <article className="pcard">
      <div className="pimg">
        <Link href={href} tabIndex={-1} aria-hidden>
          {image ? <Image src={image} alt={product.name} fill sizes="(max-width: 760px) 50vw, 240px" unoptimized={sample} /> : <span>{product.name.charAt(0)}</span>}
        </Link>
        {discount > 0 && <em>{discount}% off</em>}
        {sample && <small>Sample image</small>}
        <WishButton icon item={{ id: product.id, name: product.name, image: image ?? "", price: known ? Number(product.price) : null }} />
        <button type="button" className="quick" onClick={() => openPanel("quick", product)}>Quick view</button>
      </div>
      <div>
        <span className="kind">{product.category.name}</span>
        <h3><Link href={href}>{product.name}</Link></h3>
        <p>{known ? <><b>{price(product.price)}</b> {discount > 0 && <s>{price(product.mrp)}</s>}</> : <span className="muted">Price coming soon</span>}</p>
      </div>
      <AddToCart productId={product.id} inStock={product.inStock} />
    </article>
  );
}
