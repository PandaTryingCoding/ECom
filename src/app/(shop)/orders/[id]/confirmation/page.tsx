import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSummary } from "@/components/store/order-summary";
import { OrderRefresher } from "@/components/store/order-refresher";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireUser();
  const order = await prisma.order.findFirst({
    where: { id, userId: session.user.id },
    include: { items: true, payment: true },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <OrderRefresher pending={order.status === "pending"} />
      <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">Thank you</p>
      <div className="mt-4">
        <OrderSummary order={order} />
      </div>
      {order.status === "pending" ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Waiting for Razorpay to confirm the payment. This page updates on its own.
        </p>
      ) : null}
      <Link href="/account/orders" className="mt-8 inline-block text-sm underline">
        View order history
      </Link>
    </div>
  );
}
