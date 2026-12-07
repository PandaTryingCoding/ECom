"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function OrderRefresher({ pending }: { pending: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!pending) return;
    const id = setInterval(() => router.refresh(), 2500);
    return () => clearInterval(id);
  }, [pending, router]);
  return null;
}
