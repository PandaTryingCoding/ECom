import { notFound } from "next/navigation";
import { OrderSummary } from "@/components/store/order-summary";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AccountOrderPage({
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
      <OrderSummary order={order} />
    </div>
  );
}
