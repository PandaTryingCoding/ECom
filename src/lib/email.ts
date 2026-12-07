import { Resend } from "resend";
import { formatINR } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";
import type { Order, OrderItem } from "@prisma/client";

type EmailOrder = Order & { items: OrderItem[] };

export async function sendOrderEmail(
  order: EmailOrder,
  kind: "confirmed" | "status",
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const resend = new Resend(apiKey);
  const from = process.env.EMAIL_FROM ?? "Janaya <onboarding@resend.dev>";
  const subject =
    kind === "confirmed"
      ? `Order ${order.number} confirmed`
      : `Order ${order.number} is ${ORDER_STATUS_LABEL[order.status].toLowerCase()}`;

  const rows = order.items
    .map(
      (item) =>
        `<tr><td>${item.productName} · ${item.color} / ${item.size} × ${item.quantity}</td><td align="right">${formatINR(item.lineTotal)}</td></tr>`,
    )
    .join("");

  const html = `
    <div style="font-family: Georgia, serif; color: #1c1915; line-height: 1.5;">
      <p style="letter-spacing: 0.2em; font-family: sans-serif; font-size: 12px;">JANAYA</p>
      <h1 style="font-weight: 400;">${subject}</h1>
      <p>We’ll send it to ${order.shippingName}, ${order.shippingLine1}, ${order.shippingCity} ${order.shippingPincode}.</p>
      <table style="width: 100%; border-collapse: collapse;">${rows}</table>
      <p>Shipping ${formatINR(order.shippingFee)} · Total ${formatINR(order.total)}</p>
      <p style="font-size: 13px; color: #6b645c;">Prices include GST. ${order.igst ? `IGST ${formatINR(order.igst)}` : `CGST ${formatINR(order.cgst)} · SGST ${formatINR(order.sgst)}`}.</p>
    </div>
  `;

  await resend.emails.send({
    from,
    to: order.email,
    subject,
    html,
  });
}
