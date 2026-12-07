import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { confirmPaidOrder } from "@/lib/orders";
import { verifyCheckoutSignature } from "@/lib/razorpay";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to confirm payment." }, { status: 401 });

  const body = (await request.json()) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };

  if (
    !body.razorpay_order_id ||
    !body.razorpay_payment_id ||
    !body.razorpay_signature ||
    !verifyCheckoutSignature(
      body.razorpay_order_id,
      body.razorpay_payment_id,
      body.razorpay_signature,
    )
  ) {
    return Response.json({ error: "Payment signature did not match." }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: body.razorpay_order_id },
    include: { order: true },
  });
  if (!payment || payment.order.userId !== session.user.id) {
    return Response.json({ error: "Order not found." }, { status: 404 });
  }

  const result = await confirmPaidOrder(body.razorpay_order_id, body.razorpay_payment_id);
  if (!result.ok && result.error === "STOCK") {
    return Response.json(
      { error: "Payment was captured, but the piece sold out and the order was cancelled." },
      { status: 409 },
    );
  }
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
  return Response.json({ ok: true, orderId: result.orderId });
}
