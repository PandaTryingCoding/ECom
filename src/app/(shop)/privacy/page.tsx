import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Policy title="Privacy">
      <p>
        We store the name, email, phone, and shipping address you give us so we can fulfil orders and
        show your history when you sign in.
      </p>
      <p>
        Payments are handled by Razorpay. We keep the payment reference, not your card number. If you
        sign in with Clerk, Clerk stores your login.
      </p>
      <p>We do not sell customer information.</p>
    </Policy>
  );
}
