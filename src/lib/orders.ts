import type { OrderStatus, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { sendOrderEmail } from "@/lib/email";
import { holdsStock } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";

type StockLine = { variantId: string | null; quantity: number };

export async function reserveStock(
  tx: Prisma.TransactionClient,
  items: StockLine[],
) {
  for (const item of items) {
    if (!item.variantId) throw new Error("STOCK");
    const updated = await tx.productVariant.updateMany({
      where: { id: item.variantId, stock: { gte: item.quantity } },
      data: { stock: { decrement: item.quantity } },
    });
    if (updated.count !== 1) throw new Error("STOCK");
  }
}

export async function releaseStock(
  tx: Prisma.TransactionClient,
  items: StockLine[],
) {
  for (const item of items) {
    if (!item.variantId) continue;
    await tx.productVariant.update({
      where: { id: item.variantId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

function revalidateOrder(orderId: string) {
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${orderId}`);
  revalidatePath(`/orders/${orderId}/confirmation`);
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/inventory");
  revalidatePath("/cart");
}

export async function confirmPaidOrder(
  razorpayOrderId: string,
  razorpayPaymentId: string,
) {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId },
    include: { order: { include: { items: true } } },
  });
  if (!payment) return { ok: false as const, error: "Payment not found" };

  if (
    payment.status === "captured" &&
    (holdsStock(payment.order.status) ||
      payment.order.status === "cancelled" ||
      payment.order.status === "refunded")
  ) {
    return { ok: true as const, orderId: payment.orderId, already: true };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.payment.findUnique({
        where: { id: payment.id },
        include: { order: { include: { items: true } } },
      });
      if (!current) throw new Error("MISSING");
      if (current.status === "captured" && holdsStock(current.order.status)) {
        return;
      }
      await reserveStock(tx, current.order.items);
      await tx.order.update({
        where: { id: current.orderId },
        data: { status: "paid" },
      });
      await tx.payment.update({
        where: { id: current.id },
        data: { status: "captured", razorpayPaymentId },
      });
      await tx.cart.deleteMany({ where: { userId: current.order.userId } });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "captured", razorpayPaymentId },
      });
      await prisma.order.update({
        where: { id: payment.orderId },
        data: { status: "cancelled" },
      });
      revalidateOrder(payment.orderId);
      return { ok: false as const, error: "STOCK", orderId: payment.orderId };
    }
    throw error;
  }

  const order = await prisma.order.findUnique({
    where: { id: payment.orderId },
    include: { items: true },
  });
  if (order && order.status === "paid") {
    await sendOrderEmail(order, "confirmed");
  }
  revalidateOrder(payment.orderId);
  return { ok: true as const, orderId: payment.orderId };
}

export async function transitionOrderStatus(orderId: string, status: OrderStatus) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, payment: true },
  });
  if (!order) return { ok: false as const, error: "Order not found" };
  if (order.status === status) return { ok: true as const };

  const wasHeld = holdsStock(order.status);
  const willHold = holdsStock(status);

  try {
    await prisma.$transaction(async (tx) => {
      if (!wasHeld && willHold) await reserveStock(tx, order.items);
      if (wasHeld && !willHold) await releaseStock(tx, order.items);
      await tx.order.update({ where: { id: orderId }, data: { status } });
      if (order.payment?.method === "cod" && status === "delivered") {
        await tx.payment.update({
          where: { orderId },
          data: { status: "captured" },
        });
      }
      if (status === "refunded" && order.payment) {
        await tx.payment.update({
          where: { orderId },
          data: { status: "refunded" },
        });
      }
      if (status === "cancelled" && order.payment?.status === "pending") {
        await tx.payment.update({
          where: { orderId },
          data: { status: "failed" },
        });
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK") {
      return {
        ok: false as const,
        error: "Not enough stock to move this order forward.",
      };
    }
    throw error;
  }

  const updated = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (
    updated &&
    (status === "shipped" ||
      status === "delivered" ||
      status === "cancelled" ||
      status === "refunded")
  ) {
    await sendOrderEmail(updated, "status");
  }
  revalidateOrder(orderId);
  return { ok: true as const };
}
