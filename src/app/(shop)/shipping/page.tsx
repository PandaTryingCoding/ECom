import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";

export const metadata: Metadata = { title: "Shipping" };

export default function ShippingPage() {
  return (
    <Policy title="Shipping">
      <p>Orders leave our Mumbai studio within two working days after they are confirmed.</p>
      <p>
        Shipping is ₹99, and complimentary once the order crosses the free-shipping threshold set in
        the shop admin. Delivery usually takes 3–7 days inside India.
      </p>
      <p>We currently ship within India only.</p>
    </Policy>
  );
}
