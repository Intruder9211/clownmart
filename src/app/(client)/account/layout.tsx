import "@/frontend/client/dashboard/account.scss";
import { Overlays } from "@/frontend/client/storefront/Overlays";
import { Faq, Head, Picks } from "@/frontend/client/storefront/Sections";
import "@/frontend/client/storefront/shop.scss";
import { Shell } from "@/frontend/client/dashboard/Shell";

// shows live products, so it is rendered per request and never at build time
export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Shell>
      {children}
      <Picks title="Products you may like" />
      <Head eyebrow="Help" title="Common questions" href="/faq" />
      <Faq />
      <Overlays />
    </Shell>
  );
}
