import { prisma } from "@/lib/prisma";
import type { CartLine } from "@/lib/cart";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    items?: { variantId?: string; quantity?: number }[];
  };
  const requested = Array.isArray(body.items) ? body.items : [];
  const ids = requested.flatMap((item) => (item.variantId ? [item.variantId] : []));
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: ids }, product: { published: true } },
    include: {
      product: { include: { images: { orderBy: { sort: "asc" }, take: 1 } } },
    },
  });
  const byId = new Map(variants.map((variant) => [variant.id, variant]));
  const lines: CartLine[] = requested.flatMap((item) => {
    if (!item.variantId) return [];
    const variant = byId.get(item.variantId);
    if (!variant) return [];
    const quantity = Math.max(1, Math.min(10, Number(item.quantity) || 1));
    return [
      {
        variantId: variant.id,
        quantity,
        stock: variant.stock,
        name: variant.product.name,
        slug: variant.product.slug,
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        image: variant.product.images[0]?.url ?? null,
        unitPrice: variant.price,
        compareAtPrice: variant.compareAtPrice,
        gstRate: variant.product.gstRate,
      },
    ];
  });

  return Response.json({ lines });
}
