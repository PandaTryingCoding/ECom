import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const lineInclude = {
  variant: {
    include: {
      product: {
        include: {
          images: { orderBy: { sort: "asc" }, take: 1 },
        },
      },
    },
  },
} satisfies Prisma.CartItemInclude;

export type CartLine = {
  variantId: string;
  quantity: number;
  stock: number;
  name: string;
  slug: string;
  size: string;
  color: string;
  sku: string;
  image: string | null;
  unitPrice: number;
  compareAtPrice: number | null;
  gstRate: number;
};

export async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function getCartLines(userId: string): Promise<CartLine[]> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: lineInclude } },
  });
  if (!cart) return [];

  return cart.items.flatMap((item) => {
    const variant = item.variant;
    if (!variant.product.published) return [];
    return [
      {
        variantId: variant.id,
        quantity: item.quantity,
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
}

export async function getCartCount(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });
  return cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}
