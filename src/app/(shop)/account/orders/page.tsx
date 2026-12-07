import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";

export default async function OrdersPage() {
  const session = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl">Order history</h1>
      <ul className="mt-8 divide-y border-y">
        {orders.length ? (
          orders.map((order) => (
            <li key={order.id}>
              <Link href={`/account/orders/${order.id}`} className="flex items-center justify-between py-4 text-sm">
                <span>
                  {order.number}
                  <span className="block text-xs text-muted-foreground">
                    {formatDate(order.createdAt)} · {ORDER_STATUS_LABEL[order.status]}
                  </span>
                </span>
                <span>{formatINR(order.total)}</span>
              </Link>
            </li>
          ))
        ) : (
          <li className="py-6 text-sm text-muted-foreground">
            When you place an order, it will show up here.
          </li>
        )}
      </ul>
    </div>
  );
}
