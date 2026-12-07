import { CheckoutForm } from "@/components/store/checkout-form";
import { EmptyCheckout } from "@/components/store/empty-checkout";
import { requireUser } from "@/lib/auth";
import { getCartLines } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { razorpayConfigured } from "@/lib/razorpay";
import { getSettings } from "@/lib/settings";

export default async function CheckoutPage() {
  const session = await requireUser();
  const [lines, addresses, settings] = await Promise.all([
    getCartLines(session.user.id),
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: { isDefault: "desc" },
    }),
    getSettings(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {lines.length ? (
        <CheckoutForm
          lines={lines}
          addresses={addresses}
          shopState={settings.shopState}
          shippingFee={settings.shippingFee}
          freeShippingThreshold={settings.freeShippingThreshold}
          codEnabled={settings.codEnabled}
          razorpayEnabled={razorpayConfigured()}
          defaultName={session.user.name ?? ""}
          defaultPhone={session.user.phone ?? ""}
        />
      ) : (
        <EmptyCheckout />
      )}
    </div>
  );
}
