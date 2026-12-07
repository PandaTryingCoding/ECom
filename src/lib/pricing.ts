export function splitInclusiveGst(amountPaise: number, ratePercent: number) {
  if (ratePercent <= 0) return { taxable: amountPaise, gst: 0 };
  const taxable = Math.round((amountPaise * 100) / (100 + ratePercent));
  return { taxable, gst: amountPaise - taxable };
}

export type QuoteLine = {
  unitPrice: number;
  quantity: number;
  gstRate: number;
};

export function quoteOrder(input: {
  lines: QuoteLine[];
  shippingState: string;
  shopState: string;
  shippingFee: number;
  freeShippingThreshold: number;
}) {
  let subtotal = 0;
  let gstTotal = 0;

  for (const line of input.lines) {
    const lineTotal = line.unitPrice * line.quantity;
    subtotal += lineTotal;
    gstTotal += splitInclusiveGst(lineTotal, line.gstRate).gst;
  }

  const shipping =
    subtotal >= input.freeShippingThreshold || subtotal === 0
      ? 0
      : input.shippingFee;
  const sameState =
    input.shippingState.trim().toLowerCase() ===
    input.shopState.trim().toLowerCase();
  const half = Math.floor(gstTotal / 2);

  return {
    subtotal,
    shippingFee: shipping,
    taxableValue: subtotal - gstTotal,
    cgst: sameState ? half : 0,
    sgst: sameState ? gstTotal - half : 0,
    igst: sameState ? 0 : gstTotal,
    total: subtotal + shipping,
  };
}
