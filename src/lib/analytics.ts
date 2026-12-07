import { holdsStock } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";

function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export async function getDashboard(days: number) {
  const span = days === 7 || days === 90 ? days : 30;
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (span - 1));

  const [orders, lowStock] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: from } },
      include: {
        items: {
          include: {
            variant: { include: { product: { include: { category: true } } } },
          },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 }, product: { published: true } },
      include: { product: true },
      orderBy: { stock: "asc" },
      take: 8,
    }),
  ]);

  const counted = orders.filter((order) => holdsStock(order.status));
  const revenue = counted.reduce((sum, order) => sum + order.total, 0);
  const buckets = new Map<string, { label: string; revenue: number; orders: number }>();

  for (let index = 0; index < span; index += 1) {
    const date = new Date(from);
    date.setDate(from.getDate() + index);
    buckets.set(dayKey(date), {
      label: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      revenue: 0,
      orders: 0,
    });
  }

  for (const order of counted) {
    const bucket = buckets.get(dayKey(order.createdAt));
    if (!bucket) continue;
    bucket.revenue += order.total / 100;
    bucket.orders += 1;
  }

  const categoryMap = new Map<string, number>();
  const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();

  for (const order of counted) {
    for (const item of order.items) {
      const category = item.variant?.product.category.name ?? "Uncategorised";
      categoryMap.set(category, (categoryMap.get(category) ?? 0) + item.lineTotal / 100);
      const current = productMap.get(item.productName) ?? {
        name: item.productName,
        quantity: 0,
        revenue: 0,
      };
      current.quantity += item.quantity;
      current.revenue += item.lineTotal / 100;
      productMap.set(item.productName, current);
    }
  }

  return {
    days: span,
    revenue,
    orderCount: counted.length,
    average: counted.length ? Math.round(revenue / counted.length) : 0,
    series: [...buckets.values()],
    categories: [...categoryMap.entries()]
      .map(([name, revenueRupees]) => ({ name, revenue: revenueRupees }))
      .sort((a, b) => b.revenue - a.revenue),
    topProducts: [...productMap.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5),
    lowStock,
    recent: orders.slice(0, 6),
  };
}
