import Link from "next/link";
import { formatDate, formatINR } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@prisma/client";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = ORDER_STATUSES.includes(params.status as OrderStatus)
    ? (params.status as OrderStatus)
    : undefined;
  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { payment: true },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Orders</h1>
      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/admin/orders" className={`border px-2 py-1 ${!status ? "bg-primary text-primary-foreground" : "bg-card"}`}>
          All
        </Link>
        {ORDER_STATUSES.map((item) => (
          <Link
            key={item}
            href={`/admin/orders?status=${item}`}
            className={`border px-2 py-1 ${status === item ? "bg-primary text-primary-foreground" : "bg-card"}`}
          >
            {ORDER_STATUS_LABEL[item]}
          </Link>
        ))}
      </div>
      <ul className="divide-y border-y text-sm">
        {orders.map((order) => (
          <li key={order.id}>
            <Link href={`/admin/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span>
                {order.number}
                <span className="block text-xs text-muted-foreground">
                  {order.shippingName} · {formatDate(order.createdAt)} · {ORDER_STATUS_LABEL[order.status]}
                </span>
              </span>
              <span>{formatINR(order.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
