"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, Sparkles, User } from "lucide-react";
import { cn } from "cn";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Shop", icon: LayoutGrid },
  { href: "/products?sort=newest", label: "New", icon: Sparkles },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Account", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/products/") || pathname.startsWith("/checkout")) return null;

  return (
    <>
      <div className="h-16 lg:hidden" />
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 rounded-t-2xl border-t bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden">
        {items.map((item) => {
          const path = item.href.split("?")[0];
          const active = path === "/" ? pathname === "/" : pathname === path && !item.href.includes("?");
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px]",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
