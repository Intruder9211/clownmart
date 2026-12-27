import Link from "next/link";
import "@/frontend/client/storefront/shop.scss";
import { Footer } from "@/frontend/client/storefront/Footer";
import { Header } from "@/frontend/client/storefront/Header";
import { Overlays } from "@/frontend/client/storefront/Overlays";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="shop">
        <div className="card empty">
          <h1>Page not found</h1>
          <p className="muted">The page you are looking for does not exist or has moved.</p>
          <Link href="/products" className="btn">Browse products</Link>
        </div>
      </main>
      <Footer />
      <Overlays />
    </>
  );
}
