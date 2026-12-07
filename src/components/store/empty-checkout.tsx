"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readGuestCart } from "@/lib/guest-cart";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("janaya-cart", onStoreChange);
  return () => window.removeEventListener("janaya-cart", onStoreChange);
}

export function EmptyCheckout() {
  const moving = useSyncExternalStore(
    subscribe,
    () => readGuestCart().length > 0,
    () => false,
  );

  if (moving) {
    return <p className="text-sm text-muted-foreground">Bringing your bag over…</p>;
  }

  return (
    <div>
      <h1 className="font-serif text-4xl">Your bag is empty</h1>
      <Link href="/products" className="mt-4 inline-block text-sm underline">
        Continue shopping
      </Link>
    </div>
  );
}
