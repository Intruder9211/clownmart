import Cart from "@/frontend/client/storefront/Cart";
import { Faq, Features, Head, perks, Picks } from "@/frontend/client/storefront/Sections";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <>
      <Cart />
      <Features items={perks} />
      <Picks title="Add something more" />
      <Head eyebrow="Help" title="Common questions" href="/faq" />
      <Faq />
    </>
  );
}
export const metadata = { title: "Your Cart" };
