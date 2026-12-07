import { headers } from "next/headers";
import { confirmPaidOrder } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";

type RazorpayEvent = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
};

export async function POST(request: Request) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
    return new Response("Webhook secret missing", { status: 500 });
  }

  const raw = await request.text();
  const headerList = await headers();
  const signature = headerList.get("x-razorpay-signature");
  if (!verifyWebhookSignature(raw, signature)) {
    return new Response("Invalid signature", { status: 400 });
  }

  const event = JSON.parse(raw) as RazorpayEvent;
  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id && payment.id) {
      await confirmPaidOrder(payment.order_id, payment.id);
    }
  }

  return new Response("ok", { status: 200 });
}
