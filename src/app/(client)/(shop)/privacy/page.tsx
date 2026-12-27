import { Policy } from "@/frontend/client/storefront/Policy";

export default function Page() {
  return (
    <Policy
      title="Privacy policy"
      intro="What we collect, why we need it, and the choices you have."
      sections={[
        ["What we collect", "Your name, email, mobile number, delivery address and order history."],
        ["Why we use it", "To create your account, deliver orders, send order emails and meet tax record rules."],
        ["Who we share it with", "Only with services needed to run your order, such as the payment gateway, courier partner, email and sign-in providers."],
        ["Cookies", "A sign-in cookie keeps you logged in. Your cart is saved in your browser."],
        ["Analytics cookies", "If you accept, Google Analytics and Meta Pixel measure visits and ads. You can decline."],
        ["Payments", "Card and UPI details are entered with the payment gateway. We do not store them."],
        ["How long we keep it", "Order and invoice records are kept as long as tax law requires."],
        ["Your choices", "To correct or delete your data, write to [support email]."],
      ]}
    />
  );
}
export const metadata = { title: "Privacy Policy" };
