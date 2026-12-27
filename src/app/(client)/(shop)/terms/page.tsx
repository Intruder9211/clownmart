import { Policy } from "@/frontend/client/storefront/Policy";

export default function Page() {
  return (
    <Policy
      title="Terms and conditions"
      intro="The rules that apply when you shop with us."
      sections={[
        ["Seller", "This shop is run by [business name], [address], GSTIN [GSTIN]."],
        ["Accounts", "Keep your email account secure, as login codes are sent to it."],
        ["Prices", "Prices are in Indian rupees and include taxes unless stated otherwise."],
        ["Orders", "We may cancel an order if an item is unavailable or the order looks fraudulent. Any amount paid is refunded."],
        ["Payment", "Pay online where offered, or cash on delivery. Cash on delivery may be limited for some accounts."],
        ["Product pictures", "Colour and finish may look slightly different from the picture on your screen."],
        ["Returns", "Returns and refunds follow our Returns and refunds policy."],
        ["Law", "These terms follow the laws of India. Courts of [city] have jurisdiction."],
      ]}
    />
  );
}
export const metadata = { title: "Terms & Conditions" };
