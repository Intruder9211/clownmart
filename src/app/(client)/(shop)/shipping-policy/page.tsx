import { Policy } from "@/frontend/client/storefront/Policy";

export default function Page() {
  return (
    <Policy
      title="Shipping policy"
      intro="How and when your order reaches you."
      sections={[
        ["Dispatch", "Orders are dispatched within [number] working days."],
        ["Delivery time", "Delivery usually takes [number] to [number] days, depending on your location."],
        ["Charges", "Any shipping charge is included in the order total shown in your account."],
        ["Tracking", "Once shipped, press Track on the order in your account."],
        ["Address", "Check your address and pincode before you place the order, so the courier can reach you."],
        ["Damaged parcel", "If a parcel arrives damaged, take a photo and contact us."],
      ]}
    />
  );
}
export const metadata = { title: "Shipping Policy" };
