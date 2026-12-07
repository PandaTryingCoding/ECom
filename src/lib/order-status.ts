import type { OrderStatus } from "@prisma/client";

export const STOCK_HELD: OrderStatus[] = [
  "paid",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
];

export function holdsStock(status: OrderStatus) {
  return STOCK_HELD.includes(status);
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "paid",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];
