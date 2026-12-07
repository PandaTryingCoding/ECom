"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { mergeCart } from "@/actions/cart";
import { clearGuestCart, readGuestCart } from "@/lib/guest-cart";

export function CartSync({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (!signedIn || started.current) return;
    const items = readGuestCart();
    if (!items.length) return;
    started.current = true;
    mergeCart(items).then(() => {
      clearGuestCart();
      router.refresh();
    });
  }, [router, signedIn]);

  return null;
}
