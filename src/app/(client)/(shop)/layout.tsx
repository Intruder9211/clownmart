import "@/frontend/client/dashboard/account.scss";
import "@/frontend/client/storefront/shop.scss";
import { Analytics } from "@/frontend/client/storefront/Analytics";
import { Footer } from "@/frontend/client/storefront/Footer";
import { Overlays } from "@/frontend/client/storefront/Overlays";
import { Motion } from "@/frontend/client/storefront/Motion";
import { Header } from "@/frontend/client/storefront/Header";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="shop">{children}</main>
      <Footer />
      <Motion />
      <Overlays />
      <Analytics gaId={process.env.GA_MEASUREMENT_ID} pixelId={process.env.META_PIXEL_ID} />
    </>
  );
}
