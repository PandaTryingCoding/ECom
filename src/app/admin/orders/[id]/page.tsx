import { notFound } from "next/navigation";
import { updateOrderStatus } from "@/actions/admin";
import { OrderSummary } from "@/components/store/order-summary";
import { buttonVariants } from "@/components/ui/button";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payment: true },
  });
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <OrderSummary order={order} />
      {query.saved ? <p className="text-sm">Status updated.</p> : null}
      {query.error === "stock" ? (
        <p className="text-sm text-destructive">Not enough stock to move this order forward.</p>
      ) : null}
      <form action={updateOrderStatus} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="orderId" value={order.id} />
        <label className="text-sm">
          Status
          <select name="status" defaultValue={order.status} className="mt-1 block h-10 border bg-card px-2">
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </label>
        <button className={`${buttonVariants()} h-10 px-4`} type="submit">
          Update status
        </button>
      </form>
      <p className="max-w-xl text-xs text-muted-foreground">
        Moving an order into paid, confirmed, packed, shipped, or delivered reserves stock. Cancelling
        or refunding puts it back. Refund the money itself in the Razorpay dashboard, then mark the
        order refunded here.
      </p>
    </div>
  );
}
