"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getCartLines } from "@/lib/cart";
import { sendOrderEmail } from "@/lib/email";
import { isIndianState } from "@/lib/india";
import { reserveStock } from "@/lib/orders";
import { quoteOrder } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { getRazorpay, razorpayConfigured } from "@/lib/razorpay";
import { getSettings } from "@/lib/settings";

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/),
  line1: z.string().trim().min(4),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2),
  state: z.string().trim().refine(isIndianState),
  pincode: z.string().trim().regex(/^\d{6}$/),
  method: z.enum(["razorpay", "cod"]),
  saveAddress: z.boolean(),
});

export type PlaceOrderResult =
  | { ok: true; method: "cod"; orderId: string }
  | {
      ok: true;
      method: "razorpay";
      orderId: string;
      orderNumber: string;
      razorpayOrderId: string;
      amount: number;
      key: string;
      name: string;
      email: string;
      phone: string;
    }
  | { ok: false; error: string };

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Sign in to check out." };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Check the address and phone number, then try again." };
  }

  const data = parsed.data;
  const settings = await getSettings();
  if (data.method === "cod" && !settings.codEnabled) {
    return { ok: false, error: "Cash on delivery is turned off." };
  }
  if (data.method === "razorpay" && !razorpayConfigured()) {
    return {
      ok: false,
      error: "Online payment is not configured yet. Use cash on delivery.",
    };
  }

  const lines = await getCartLines(session.user.id);
  if (!lines.length) return { ok: false, error: "Your bag is empty." };
  const short = lines.find((line) => line.quantity > line.stock);
  if (short) {
    return {
      ok: false,
      error: `${short.name} in ${short.color} / ${short.size} does not have enough stock.`,
    };
  }

  const quote = quoteOrder({
    lines: lines.map((line) => ({
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      gstRate: line.gstRate,
    })),
    shippingState: data.state,
    shopState: settings.shopState,
    shippingFee: settings.shippingFee,
    freeShippingThreshold: settings.freeShippingThreshold,
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { phone: data.phone, name: session.user.name || data.fullName },
  });

  if (data.saveAddress) {
    await prisma.address.updateMany({
      where: { userId: session.user.id, isDefault: true },
      data: { isDefault: false },
    });
    await prisma.address.create({
      data: {
        userId: session.user.id,
        fullName: data.fullName,
        phone: data.phone,
        line1: data.line1,
        line2: data.line2 || null,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        isDefault: true,
      },
    });
  }

  const number = `JN-${Date.now().toString(36).toUpperCase()}`;
  const orderData = {
    number,
    userId: session.user.id,
    email: session.user.email,
    phone: data.phone,
    shippingName: data.fullName,
    shippingLine1: data.line1,
    shippingLine2: data.line2 || null,
    shippingCity: data.city,
    shippingState: data.state,
    shippingPincode: data.pincode,
    subtotal: quote.subtotal,
    shippingFee: quote.shippingFee,
    taxableValue: quote.taxableValue,
    cgst: quote.cgst,
    sgst: quote.sgst,
    igst: quote.igst,
    total: quote.total,
    items: {
      create: lines.map((line) => ({
        variantId: line.variantId,
        productName: line.name,
        size: line.size,
        color: line.color,
        sku: line.sku,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        gstRate: line.gstRate,
        lineTotal: line.unitPrice * line.quantity,
      })),
    },
  };

  if (data.method === "cod") {
    try {
      const order = await prisma.$transaction(async (tx) => {
        await reserveStock(
          tx,
          lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
        );
        const created = await tx.order.create({
          data: {
            ...orderData,
            status: "confirmed",
            payment: {
              create: {
                method: "cod",
                status: "pending",
                amount: quote.total,
              },
            },
          },
          include: { items: true },
        });
        await tx.cart.deleteMany({ where: { userId: session.user.id } });
        return created;
      });
      await sendOrderEmail(order, "confirmed");
      revalidatePath("/cart");
      revalidatePath("/account/orders");
      return { ok: true, method: "cod", orderId: order.id };
    } catch (error) {
      if (error instanceof Error && error.message === "STOCK") {
        return {
          ok: false,
          error: "Some pieces just sold out. Review your bag and try again.",
        };
      }
      throw error;
    }
  }

  const order = await prisma.order.create({
    data: {
      ...orderData,
      status: "pending",
      payment: {
        create: { method: "razorpay", status: "pending", amount: quote.total },
      },
    },
  });

  try {
    const razorpay = getRazorpay();
    if (!razorpay) throw new Error("Razorpay is not configured");
    const razorpayOrder = await razorpay.orders.create({
      amount: quote.total,
      currency: "INR",
      receipt: number,
    });
    await prisma.payment.update({
      where: { orderId: order.id },
      data: { razorpayOrderId: razorpayOrder.id },
    });
    return {
      ok: true,
      method: "razorpay",
      orderId: order.id,
      orderNumber: number,
      razorpayOrderId: razorpayOrder.id,
      amount: quote.total,
      key: process.env.RAZORPAY_KEY_ID!,
      name: data.fullName,
      email: session.user.email,
      phone: data.phone,
    };
  } catch {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "cancelled" },
    });
    await prisma.payment.update({
      where: { orderId: order.id },
      data: { status: "failed" },
    });
    return { ok: false, error: "Could not start the payment. Try again." };
  }
}
