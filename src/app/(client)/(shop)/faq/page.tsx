import { Policy } from "@/frontend/client/storefront/Policy";
import { Faq } from "@/frontend/client/storefront/Sections";

export const dynamic = "force-dynamic";

export default function Page() {
  const fee = Number(process.env.SHIPPING_FEE || 0);
  const freeAbove = Number(process.env.FREE_SHIPPING_ABOVE || 0);
  const online = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  return (
    <Policy
      title="Frequently asked questions"
      intro="Payment, delivery, returns and your account."
      sections={[
      ]}
    >
      <h2>Payment and shipping</h2>
      <Faq items={[
        ["How can I pay?", `${online ? "Online or cash on delivery." : "Cash on delivery."} You can have up to 3 open cash on delivery orders at a time.`],
        ["What is the shipping charge?", fee === 0 ? "Shipping is free." : `₹${fee} per order${freeAbove > 0 ? `, free on orders of ₹${freeAbove} or more` : ""}.`],
        ["When will my order arrive?", "[usual delivery time, for example 4 to 7 working days]"],
        ["Can I use a coupon?", "Yes, enter the code at checkout."],
      ]} />
      <h2>Orders and returns</h2>
      <Faq />
      <h2>Your account</h2>
      <Faq items={[
        ["How do I log in?", "Enter your email and the 6-digit code we send you."],
        ["Where is my invoice?", "Open My orders and download it from the order."],
        ["Can I save products for later?", "Yes, add them to your wishlist."],
      ]} />
    </Policy>
  );
}
export const metadata = { title: "FAQs" };
