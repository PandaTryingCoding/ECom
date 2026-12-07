import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Policy title="Terms">
      <p>
        Placing an order is an offer to buy the pieces in your bag at the prices stored in our
        catalogue, including GST. We confirm the order when payment succeeds or when you choose cash
        on delivery.
      </p>
      <p>
        If a piece sells out before we can reserve it, we cancel that order and refund a captured
        payment.
      </p>
      <p>These pages describe how this shop sells. They are not a substitute for legal advice.</p>
    </Policy>
  );
}
