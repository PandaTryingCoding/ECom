"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { placeOrder, type PlaceOrderResult } from "@/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CartLine } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { INDIAN_STATES } from "@/lib/india";
import { quoteOrder } from "@/lib/pricing";

type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
};

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayCheckout = {
  open: () => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutForm({
  lines,
  addresses,
  shopState,
  shippingFee,
  freeShippingThreshold,
  codEnabled,
  razorpayEnabled,
  defaultName,
  defaultPhone,
}: {
  lines: CartLine[];
  addresses: Address[];
  shopState: string;
  shippingFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  razorpayEnabled: boolean;
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const initial = addresses.find((address) => address) ?? null;
  const [fullName, setFullName] = useState(initial?.fullName || defaultName);
  const [phone, setPhone] = useState(initial?.phone || defaultPhone);
  const [line1, setLine1] = useState(initial?.line1 ?? "");
  const [line2, setLine2] = useState(initial?.line2 ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [state, setState] = useState(initial?.state || "Maharashtra");
  const [pincode, setPincode] = useState(initial?.pincode ?? "");
  const [method, setMethod] = useState<"razorpay" | "cod">(
    razorpayEnabled ? "razorpay" : "cod",
  );
  const [saveAddress, setSaveAddress] = useState(false);
  const [pending, setPending] = useState(false);

  const quote = useMemo(
    () =>
      quoteOrder({
        lines: lines.map((line) => ({
          unitPrice: line.unitPrice,
          quantity: line.quantity,
          gstRate: line.gstRate,
        })),
        shippingState: state,
        shopState,
        shippingFee,
        freeShippingThreshold,
      }),
    [freeShippingThreshold, lines, shippingFee, shopState, state],
  );

  function applyAddress(id: string) {
    const address = addresses.find((item) => item.id === id);
    if (!address) return;
    setFullName(address.fullName);
    setPhone(address.phone);
    setLine1(address.line1);
    setLine2(address.line2 ?? "");
    setCity(address.city);
    setState(address.state);
    setPincode(address.pincode);
  }

  async function pay(result: Extract<PlaceOrderResult, { ok: true; method: "razorpay" }>) {
    const ready = await loadRazorpay();
    if (!ready || !window.Razorpay) {
      toast.error("Razorpay could not be loaded.");
      return;
    }
    const checkout = new window.Razorpay({
      key: result.key,
      amount: result.amount,
      currency: "INR",
      name: "Janaya",
      description: `Order ${result.orderNumber}`,
      order_id: result.razorpayOrderId,
      prefill: { name: result.name, email: result.email, contact: result.phone },
      theme: { color: "#1f3a34" },
      handler: async (response: RazorpaySuccess) => {
        const verified = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(response),
        });
        if (!verified.ok) {
          const body = (await verified.json()) as { error?: string };
          toast.error(body.error ?? "Payment could not be confirmed.");
          router.push(`/orders/${result.orderId}/confirmation`);
          return;
        }
        router.push(`/orders/${result.orderId}/confirmation`);
        router.refresh();
      },
    });
    checkout.open();
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const result = await placeOrder({
      fullName,
      phone,
      line1,
      line2,
      city,
      state,
      pincode,
      method,
      saveAddress,
    });
    setPending(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    if (result.method === "cod") {
      router.push(`/orders/${result.orderId}/confirmation`);
      router.refresh();
      return;
    }
    await pay(result);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Prices include GST. {shopState} orders split into CGST and SGST. Other states are charged IGST.
          </p>
        </div>
        {addresses.length ? (
          <label className="block text-sm">
            Saved address
            <select
              className="mt-1 h-10 w-full border bg-card px-2"
              defaultValue=""
              onChange={(event) => applyAddress(event.target.value)}
            >
              <option value="" disabled>
                Choose one
              </option>
              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.fullName}, {address.city}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <Input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="h-10" />
          </Field>
          <Field label="Mobile">
            <Input value={phone} onChange={(event) => setPhone(event.target.value)} required inputMode="numeric" className="h-10" />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Input value={line1} onChange={(event) => setLine1(event.target.value)} required className="h-10" />
          </Field>
          <Field label="Apartment, area" className="sm:col-span-2">
            <Input value={line2} onChange={(event) => setLine2(event.target.value)} className="h-10" />
          </Field>
          <Field label="City">
            <Input value={city} onChange={(event) => setCity(event.target.value)} required className="h-10" />
          </Field>
          <Field label="State">
            <select
              value={state}
              onChange={(event) => setState(event.target.value)}
              className="h-10 w-full border bg-card px-2 text-sm"
            >
              {INDIAN_STATES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </Field>
          <Field label="Pincode">
            <Input value={pincode} onChange={(event) => setPincode(event.target.value)} required inputMode="numeric" className="h-10" />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={saveAddress}
            onChange={(event) => setSaveAddress(event.target.checked)}
          />
          Save this address
        </label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Payment</legend>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="method"
              checked={method === "razorpay"}
              disabled={!razorpayEnabled}
              onChange={() => setMethod("razorpay")}
            />
            Pay online with Razorpay
            {!razorpayEnabled ? " (add test keys to enable)" : ""}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="method"
              checked={method === "cod"}
              disabled={!codEnabled}
              onChange={() => setMethod("cod")}
            />
            Cash on delivery
          </label>
        </fieldset>
      </div>
      <aside className="h-fit space-y-3 border bg-card p-5 text-sm">
        <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">Order</p>
        {lines.map((line) => (
          <p key={line.variantId} className="flex justify-between gap-3">
            <span>
              {line.name} · {line.color}/{line.size} × {line.quantity}
            </span>
            <span>{formatINR(line.unitPrice * line.quantity)}</span>
          </p>
        ))}
        <div className="space-y-1 border-t pt-3 text-muted-foreground">
          <p className="flex justify-between"><span>Taxable value</span><span>{formatINR(quote.taxableValue)}</span></p>
          {quote.igst ? (
            <p className="flex justify-between"><span>IGST</span><span>{formatINR(quote.igst)}</span></p>
          ) : (
            <>
              <p className="flex justify-between"><span>CGST</span><span>{formatINR(quote.cgst)}</span></p>
              <p className="flex justify-between"><span>SGST</span><span>{formatINR(quote.sgst)}</span></p>
            </>
          )}
          <p className="flex justify-between"><span>Shipping</span><span>{quote.shippingFee ? formatINR(quote.shippingFee) : "Free"}</span></p>
        </div>
        <p className="flex items-end justify-between border-t pt-3">
          <span>Total</span>
          <span className="font-serif text-3xl text-foreground">{formatINR(quote.total)}</span>
        </p>
        <Button className="h-11 w-full" disabled={pending} type="submit">
          {pending ? "Placing order…" : method === "cod" ? "Place COD order" : "Pay now"}
        </Button>
      </aside>
    </form>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-1">{label}</Label>
      {children}
    </div>
  );
}
