import { Policy } from "@/frontend/client/storefront/Policy";

export default function Page() {
  return (
    <Policy
      title="Returns and refunds"
      intro="How to send something back and get your money."
      sections={[
        ["How to return", "Open My orders, choose the delivered order and press Return."],
        ["Time limit", "Ask for a return within [number] days of delivery."],
        ["Condition", "Items should be unused and in original packing. We check them on arrival."],
        ["Damaged or wrong item", "Mention it in the return reason and keep the packing."],
        ["Refunds", "After the check, refunds are made within [number] working days."],
        ["Cancellation", "You can cancel from My orders before the order is shipped."],
      ]}
    />
  );
}
export const metadata = { title: "Return Policy" };
