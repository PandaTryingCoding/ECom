import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";

export const metadata: Metadata = { title: "Returns" };

export default function ReturnsPage() {
  return (
    <Policy title="Returns">
      <p>Unworn items with tags attached can be returned within 7 days of delivery.</p>
      <p>
        Write to the shop email with your order number. Once we receive the piece, prepaid orders are
        refunded to the original payment method. Cash on delivery orders are refunded by bank transfer.
      </p>
      <p>Sale pieces marked down in the shop can be exchanged for size, subject to stock.</p>
    </Policy>
  );
}
