import { Policy } from "@/frontend/client/storefront/Policy";
import { Faq } from "@/frontend/client/storefront/Sections";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Policy
      title="Contact us"
      intro="Questions about a product or an order? Reach us here."
      sections={[
        ["Business", process.env.BUSINESS_NAME || "[business name]"],
        ["Address", process.env.BUSINESS_ADDRESS || "[business address]"],
        ["Phone", process.env.BUSINESS_PHONE || "[phone number]"],
        ["Email", process.env.BUSINESS_EMAIL || "[support email]"],
        ["Grievance officer", "[name and email]"],
        ["For an order", "Mention your order number, shown in My orders."],
      ]}
    >
      <h2>Quick answers</h2>
      <Faq />
    </Policy>
  );
}
export const metadata = { title: "Contact Us" };
