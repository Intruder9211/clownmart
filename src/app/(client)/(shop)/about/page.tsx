import { Policy } from "@/frontend/client/storefront/Policy";
import { Features, perks, Steps } from "@/frontend/client/storefront/Sections";

export default function Page() {
  return (
    <Policy
      title="About ClownMart"
      intro="Practical products for home, fitness and travel."
      sections={[
        ["What we sell", "Organisers for home and kitchen, simple fitness gear, and accessories for cars and bikes."],
        ["How we choose", "We look for things that solve a small daily problem, are light, and are hard to break."],
        ["How we work", "You order on this website, pay online where offered or on delivery, and follow your order from your account."],
        ["Who we are", "[two or three lines about you: who runs ClownMart, from which city, and why]"],
      ]}
    >
      <Features items={perks} />
      <Steps />
    </Policy>
  );
}
export const metadata = { title: "About Us" };
