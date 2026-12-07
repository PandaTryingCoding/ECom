"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { getCartLines, getOrCreateCart } from "@/lib/cart";
import type { GuestCartItem } from "@/lib/guest-cart";
import { prisma } from "@/lib/prisma";

async function addVariant(userId: string, variantId: string, quantity: number) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });
  if (!variant || !variant.product.published || variant.stock < 1) return;
  const cart = await getOrCreateCart(userId);
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });
  const next = Math.min(
    variant.stock,
    Math.max(1, (existing?.quantity ?? 0) + quantity),
  );
  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    create: { cartId: cart.id, variantId, quantity: Math.min(quantity, variant.stock) },
    update: { quantity: next },
  });
}

export async function addToCart(variantId: string, quantity: number) {
  const session = await getSession();
  if (!session) return { ok: false as const, error: "Sign in to save your bag." };
  await addVariant(session.user.id, variantId, quantity);
  revalidatePath("/cart");
  const lines = await getCartLines(session.user.id);
  return {
    ok: true as const,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
  };
}

export async function updateCartQuantity(variantId: string, quantity: number) {
  const session = await getSession();
  if (!session) return { ok: false as const, error: "Sign in to update your bag." };
  const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
  if (!cart) return { ok: false as const, error: "Your bag is empty." };

  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  } else {
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) return { ok: false as const, error: "That piece is no longer available." };
    await prisma.cartItem.update({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
      data: { quantity: Math.min(quantity, variant.stock) },
    });
  }

  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { ok: true as const };
}

export async function mergeCart(items: GuestCartItem[]) {
  const session = await getSession();
  if (!session) return { ok: false as const };
  for (const item of items) {
    if (!item.variantId || item.quantity < 1) continue;
    await addVariant(session.user.id, item.variantId, item.quantity);
  }
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { ok: true as const };
}
