import Image from "next/image";
import Link from "next/link";
import { latestReviews } from "@/backend/client/highlights";
import { shelf } from "@/backend/client/shelf";
import { bySlugs, categories, categoryHref, type CategorySlug } from "@/data/products";
import { Carousel } from "./Carousel";
import { Newsletter } from "./Newsletter";
import { ProductCard } from "./ProductCard";

const Line = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;

const why = [
  ["Practical Products", "Useful solutions for everyday needs.", "M14 6a4 4 0 0 0-5 5l-6 6 4 4 6-6a4 4 0 0 0 5-5l-3 3-4-4z"],
  ["Everyday Convenience", "Make daily routines simpler.", "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"],
  ["Versatile Collections", "Essentials for home, fitness and travel.", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
  ["Easy Shopping", "Discover products without the hassle.", "M6 8h12l1 13H5L6 8zm3 0V6a3 3 0 0 1 6 0v2"],
];

const collections: { slug: CategorySlug; heading: string; text: string; cta: string; image: string; alt: string; note: string }[] = [
  { slug: "home-kitchen", heading: "A Place for Everything.", text: "Discover smart storage solutions that help keep your home neat, organised and clutter-free.", cta: "Shop Home & Kitchen", image: "/images/banners/kitchen.jpg", alt: "Tidy modern kitchen with a clear counter", note: "Home organisation products for every room: kitchen storage organisers, drawer organisers, fridge storage organisers, wardrobe organisers and space-saving home accessories." },
  { slug: "fitness", heading: "Move More. Feel Better.", text: "Everyday fitness essentials to support your active lifestyle, whether at home, outdoors or at the gym.", cta: "Shop Fitness Accessories", image: "/images/banners/fitness-class.jpg", alt: "Group exercising on mats in a bright studio", note: "Fitness accessories and home workout accessories, including resistance bands for exercise, yoga accessories, a skipping rope and gym accessories." },
  { slug: "car-bike", heading: "Make Every Journey Better.", text: "Smart accessories that bring more comfort, convenience and organisation to your everyday rides.", cta: "Shop Car & Bike Accessories", image: "/images/banners/bike.jpg", alt: "Rider on a motorcycle on an open road", note: "Car accessories and bike accessories: car interior organisers, a car mobile phone holder, a bike mobile holder and a microfibre car cleaning cloth." },
];

function Title({ title, sub, id }: { title: string; sub?: string; id?: string }) {
  return (
    <div className="title" id={id} data-reveal>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export default async function Home() {
  const [items, reviews] = await Promise.all([shelf(), latestReviews()]);
  const cards = (slugs: string[]) => bySlugs(items, slugs).map((p) => <ProductCard key={p.slug} product={p} />);

  return (
    <>
      <section className="hero bleed">
        <div className="copy">
          <span className="eyebrow">Everyday essentials, reimagined</span>
          <h1>Make Everyday Living Smarter.</h1>
          <p>Discover thoughtfully selected essentials for an organised home, an active lifestyle and smoother journeys.</p>
          <div className="actions">
            <a href="#collections" className="btn">Shop Collections</a>
            <a href="#favourites" className="btn ghost">Explore Best Sellers</a>
          </div>
        </div>
        <div className="collage">
          {categories.map((c, i) => (
            <figure key={c.slug}>
              <Image src={c.slug === "home-kitchen" ? "/images/banners/kitchen.jpg" : c.image} alt={c.alt} fill sizes={i ? "(max-width: 900px) 50vw, 25vw" : "(max-width: 900px) 100vw, 30vw"} priority />
              <figcaption>{c.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Title id="collections" title="Shop by Category" sub="Find the right essentials for every part of your day." />
      <div className="catcards" data-reveal="items">
        {categories.map((c) => (
          <Link key={c.slug} href={categoryHref(c.slug)}>
            <Image src={c.image} alt={c.alt} fill sizes="(max-width: 760px) 100vw, 33vw" />
            <div><h3>{c.name === "Home & Kitchen" ? c.name : c.full}</h3><p>{c.text}</p><span>Explore Collection →</span></div>
          </Link>
        ))}
      </div>

      <Title id="favourites" title="Everyday Favourites" sub="Practical picks designed to make daily life easier." />
      <div className="five" data-reveal="items">{cards(["drawer-organiser", "resistance-bands", "car-seat-gap-organiser", "adhesive-wall-hooks", "microfibre-cleaning-cloth"])}</div>
      <p className="sample">Demo listing: prices are sample values and pictures are illustrations.</p>
      <p className="more"><Link href="/products" className="btn ghost">View All Products</Link></p>

      <section className="why bleed">
        <h2>Everyday Essentials, Thoughtfully Selected.</h2>
        <div data-reveal="items">
          {why.map(([title, text, d]) => <article key={title}><Line d={d} /><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      {collections.map((c) => (
        <section className="collection" key={c.slug}>
          <div className="banner" data-reveal>
            <Image src={c.image} alt={c.alt} fill sizes="(max-width: 1200px) 100vw, 1168px" />
            <div>
              <h2>{c.heading}</h2>
              <p>{c.text}</p>
              <Link href={categoryHref(c.slug)} className="btn gold">{c.cta}</Link>
            </div>
          </div>
          <div className="five" data-reveal="items">{items.filter((p) => p.category.slug === c.slug || (c.slug === "car-bike" && p.slug === "microfibre-cleaning-cloth")).map((p) => <ProductCard key={p.slug} product={p} />)}</div>
          <p className="note-seo">{c.note}</p>
        </section>
      ))}

      <section className="lifestyle bleed">
        <div className="shots" aria-hidden>
          {["kitchen-open", "fitness", "car"].map((n) => <div key={n}><Image src={`/images/banners/${n}.jpg`} alt="" fill sizes="33vw" /></div>)}
        </div>
        <div className="words" data-reveal>
          <h2>Small Things. Big Difference.</h2>
          <p>The right everyday essentials can transform how you organise, move and travel.</p>
          <a href="#collections" className="btn gold">Discover Your Everyday Essentials</a>
        </div>
      </section>

      <Title title="Worth Adding to Your Everyday" sub="Explore more practical essentials for your daily routine." />
      <Carousel label="More essentials">{cards(["cable-organisers", "yoga-mat-strap", "hand-gripper", "car-back-seat-organiser", "gym-shaker-bottle"])}</Carousel>
      <p className="more"><Link href="/products" className="btn ghost">Explore All Products</Link></p>

      <Title title="Made for Everyday Living." sub="We're here to make everyday shopping simple." />
      {reviews.length ? (
        <div className="reviews">
          {reviews.map((r) => (
            <figure key={r.id}>
              <div aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
              <blockquote>{r.comment}</blockquote>
              <figcaption>{r.customer.name.split("@")[0] || "Customer"} on <Link href={`/products/${r.product.id}`}>{r.product.name}</Link></figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="noreviews">
          <h3>No reviews yet</h3>
          <p>Reviews from our buyers will appear here. If something is unclear before you order, ask us.</p>
          <Link href="/contact" className="btn ghost">Contact us</Link>
        </div>
      )}

      <Newsletter />
    </>
  );
}
