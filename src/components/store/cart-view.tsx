"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateCartQuantity } from "@/actions/cart";
import { buttonVariants } from "@/components/ui/button";
import type { CartLine } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { readGuestCart, writeGuestCart } from "@/lib/guest-cart";

function Lines({
  lines,
  onChange,
}: {
  lines: CartLine[];
  onChange: (variantId: string, quantity: number) => void;
}) {
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const blocked = lines.some((line) => line.quantity > line.stock || line.stock < 1);

  if (!lines.length) {
    return (
      <div className="py-16">
        <h1 className="font-serif text-4xl">Your bag is empty</h1>
        <Link href="/products" className={`${buttonVariants()} mt-6 inline-flex h-11 px-6`}>
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
      <ul className="divide-y">
        {lines.map((line) => (
          <li key={line.variantId} className="flex gap-4 py-6">
            <Link href={`/products/${line.slug}`} className="relative h-32 w-24 shrink-0 bg-muted">
              {line.image ? (
                <Image src={line.image} alt="" fill className="object-cover" sizes="96px" />
              ) : null}
            </Link>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <div>
                  <Link href={`/products/${line.slug}`} className="text-sm">
                    {line.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {line.color} / {line.size}
                  </p>
                </div>
                <p className="text-sm">{formatINR(line.unitPrice * line.quantity)}</p>
              </div>
              <div className="mt-auto flex items-center gap-3 pt-3">
                <input
                  aria-label={`Quantity for ${line.name}`}
                  type="number"
                  min={0}
                  max={line.stock}
                  value={line.quantity}
                  onChange={(event) => onChange(line.variantId, Number(event.target.value))}
                  className="h-9 w-16 border bg-card px-2 text-sm"
                />
                <button
                  type="button"
                  className="text-xs text-muted-foreground underline"
                  onClick={() => onChange(line.variantId, 0)}
                >
                  Remove
                </button>
                {line.quantity > line.stock ? (
                  <span className="text-xs text-destructive">Only {line.stock} left</span>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="h-fit border bg-card p-5">
        <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">Subtotal</p>
        <p className="mt-2 font-serif text-3xl">{formatINR(subtotal)}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          GST is included. Shipping is calculated at checkout.
        </p>
        {blocked ? (
          <p className="mt-4 text-sm text-destructive">
            Update the quantities before checking out.
          </p>
        ) : (
          <Link href="/checkout" className={`${buttonVariants()} mt-6 inline-flex h-11 w-full`}>
            Checkout
          </Link>
        )}
      </aside>
    </div>
  );
}

export function AccountCart({ lines }: { lines: CartLine[] }) {
  const router = useRouter();

  async function onChange(variantId: string, quantity: number) {
    const result = await updateCartQuantity(variantId, quantity);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-serif text-4xl">Your bag</h1>
      <div className="mt-8">
        <Lines lines={lines} onChange={onChange} />
      </div>
    </div>
  );
}

export function GuestCart() {
  const [lines, setLines] = useState<CartLine[] | null>(null);

  async function load(items = readGuestCart()) {
    if (!items.length) {
      setLines([]);
      return;
    }
    const response = await fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = (await response.json()) as { lines: CartLine[] };
    setLines(data.lines);
  }

  useEffect(() => {
    let cancelled = false;
    const items = readGuestCart();
    const request = items.length
      ? fetch("/api/cart/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        })
          .then((response) => response.json())
          .then((data: { lines: CartLine[] }) => data.lines)
      : Promise.resolve([]);
    request.then((nextLines) => {
      if (!cancelled) setLines(nextLines);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function onChange(variantId: string, quantity: number) {
    const next = readGuestCart()
      .map((item) => (item.variantId === variantId ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0);
    writeGuestCart(next);
    void load(next);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-serif text-4xl">Your bag</h1>
      <div className="mt-8">
        {lines === null ? (
          <p className="text-sm text-muted-foreground">Loading your bag…</p>
        ) : (
          <Lines lines={lines} onChange={onChange} />
        )}
      </div>
    </div>
  );
}
