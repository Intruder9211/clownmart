import { Faq, Features, Head, PageHero, perks } from "@/frontend/client/storefront/Sections";
import Checkout from "@/frontend/client/storefront/Checkout";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Cart → Address → Payment" title="Secure checkout" text="Card and UPI details are entered with the payment gateway. We do not store them." />
      <Checkout onlinePayment={!!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)} whatsappEnabled={!!(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_TEMPLATE_NAME)} />
      <Head eyebrow="Good to know" title="After you order" />
      <Features items={perks} />
      <Head eyebrow="Help" title="Common questions" href="/faq" />
      <Faq />
    </>
  );
}
export const metadata = { title: "Checkout" };
