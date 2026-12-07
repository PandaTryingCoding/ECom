import Link from "next/link";
import { SalesCharts } from "@/components/admin/sales-charts";
import { getDashboard } from "@/lib/analytics";
import { formatINR } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const params = await searchParams;
  const days = Number(params.range) || 30;
  const data = await getDashboard(days);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">Sales</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirmed orders only. Pending and cancelled payments are left out.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          {[7, 30, 90].map((range) => (
            <Link
              key={range}
              href={`/admin?range=${range}`}
              className={`border px-3 py-1 ${data.days === range ? "bg-primary text-primary-foreground" : "bg-card"}`}
            >
              {range} days
            </Link>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Revenue", formatINR(data.revenue)],
          ["Orders", String(data.orderCount)],
          ["Average order", formatINR(data.average)],
        ].map(([label, value]) => (
          <div key={label} className="border bg-card p-4">
            <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">{label}</p>
            <p className="mt-2 font-serif text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <SalesCharts series={data.series} categories={data.categories} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-2xl">Top pieces</h2>
          <ul className="mt-3 divide-y border-y text-sm">
            {data.topProducts.length ? (
              data.topProducts.map((product) => (
                <li key={product.name} className="flex justify-between py-2">
                  <span>
                    {product.name}
                    <span className="block text-xs text-muted-foreground">{product.quantity} sold</span>
                  </span>
                  <span>{formatINR(Math.round(product.revenue * 100))}</span>
                </li>
              ))
            ) : (
              <li className="py-3 text-muted-foreground">No sales in this range.</li>
            )}
          </ul>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Low stock</h2>
          <ul className="mt-3 divide-y border-y text-sm">
            {data.lowStock.map((variant) => (
              <li key={variant.id} className="flex justify-between py-2">
                <span>
                  {variant.product.name}
                  <span className="block text-xs text-muted-foreground">
                    {variant.color} / {variant.size}
                  </span>
                </span>
                <span>{variant.stock} left</span>
              </li>
            ))}
          </ul>
          <Link href="/admin/inventory" className="mt-3 inline-block text-sm underline">
            Adjust inventory
          </Link>
        </section>
      </div>
      <section>
        <h2 className="font-serif text-2xl">Recent orders</h2>
        <ul className="mt-3 divide-y border-y text-sm">
          {data.recent.map((order) => (
            <li key={order.id}>
              <Link href={`/admin/orders/${order.id}`} className="flex justify-between py-2">
                <span>
                  {order.number}
                  <span className="block text-xs text-muted-foreground">
                    {ORDER_STATUS_LABEL[order.status]}
                  </span>
                </span>
                <span>{formatINR(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
