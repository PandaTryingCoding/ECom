import type { Order, OrderItem, Payment } from "@prisma/client";
import { formatDate, formatINR } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";

export function OrderSummary({
  order,
}: {
  order: Order & { items: OrderItem[]; payment: Payment | null };
}) {
  const paymentLabel =
    order.payment?.method === "cod" ? "Cash on delivery" : "Razorpay";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">
            {order.number}
          </p>
          <h1 className="font-serif text-4xl">{ORDER_STATUS_LABEL[order.status]}</h1>
        </div>
        <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
      </div>
      <ul className="divide-y border-y">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-4 text-sm">
            <span>
              {item.productName}
              <span className="block text-xs text-muted-foreground">
                {item.color} / {item.size} · {item.sku} · Qty {item.quantity}
              </span>
            </span>
            <span>{formatINR(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">Ship to</p>
          <p className="mt-2">
            {order.shippingName}
            <br />
            {order.shippingLine1}
            {order.shippingLine2 ? `, ${order.shippingLine2}` : ""}
            <br />
            {order.shippingCity}, {order.shippingState} {order.shippingPincode}
            <br />
            {order.phone}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">Payment</p>
          <p className="mt-2">{paymentLabel}</p>
          {order.payment?.razorpayPaymentId ? (
            <p className="text-xs text-muted-foreground">{order.payment.razorpayPaymentId}</p>
          ) : null}
          <p className="flex justify-between pt-2"><span>Taxable value</span><span>{formatINR(order.taxableValue)}</span></p>
          {order.igst ? (
            <p className="flex justify-between"><span>IGST</span><span>{formatINR(order.igst)}</span></p>
          ) : (
            <>
              <p className="flex justify-between"><span>CGST</span><span>{formatINR(order.cgst)}</span></p>
              <p className="flex justify-between"><span>SGST</span><span>{formatINR(order.sgst)}</span></p>
            </>
          )}
          <p className="flex justify-between"><span>Shipping</span><span>{order.shippingFee ? formatINR(order.shippingFee) : "Free"}</span></p>
          <p className="flex justify-between pt-2 text-base"><span>Total</span><span>{formatINR(order.total)}</span></p>
        </div>
      </div>
      {order.status === "cancelled" && order.payment?.status === "captured" ? (
        <p className="text-sm text-destructive">
          Payment was captured, but the pieces were no longer in stock, so this order was cancelled. Refund it from the Razorpay dashboard.
        </p>
      ) : null}
    </div>
  );
}
