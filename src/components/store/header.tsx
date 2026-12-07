"use client";

import Link from "next/link";
import { Heart, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { demoSignOut } from "@/actions/demo-auth";
import { DeliveryBar } from "@/components/store/pincode-dialog";
import { NavDrawer, type NavCategory } from "@/components/store/nav-drawer";
import { navGroups, navHighlights } from "@/content/home";
import { readGuestCart } from "@/lib/guest-cart";
import { useWishlist } from "@/lib/local-store";

function subscribeGuestCart(onStoreChange: () => void) {
  window.addEventListener("janaya-cart", onStoreChange);
  return () => window.removeEventListener("janaya-cart", onStoreChange);
}

function guestCartCount() {
  return readGuestCart().reduce((sum, item) => sum + item.quantity, 0);
}

function CountBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 font-medium text-primary-foreground">
      {count}
    </span>
  );
}

export function Header({
  shopName,
  signedIn,
  role,
  cartCount,
  clerk,
  categories,
  announcement,
}: {
  shopName: string;
  signedIn: boolean;
  role: "customer" | "admin" | null;
  cartCount: number;
  clerk: boolean;
  categories: NavCategory[];
  announcement: string | null;
}) {
  const [ClerkSignOut, setClerkSignOut] = useState<React.ComponentType | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const guestCount = useSyncExternalStore(subscribeGuestCart, guestCartCount, () => 0);
  const wishlist = useWishlist();
  const count = signedIn ? cartCount : guestCount;

  useEffect(() => {
    if (!clerk) return;
    let active = true;
    import("@/components/store/clerk-sign-out").then((mod) => {
      if (active) setClerkSignOut(() => mod.ClerkSignOut);
    });
    return () => {
      active = false;
    };
  }, [clerk]);

  const iconLink = "relative grid size-9 place-items-center";

  return (
    <header className="bg-background">
      {announcement ? (
        <div className="overflow-hidden bg-primary py-2 text-xs tracking-[0.12em] text-primary-foreground uppercase">
          <div className="flex w-max animate-marquee gap-16 whitespace-nowrap">
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} aria-hidden={index > 0}>
                {announcement}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="border-b">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-3 lg:h-20 lg:px-6">
          <div className="flex items-center gap-1">
            <NavDrawer categories={categories} signedIn={signedIn} isAdmin={role === "admin"} />
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((open) => !open)}
              className={iconLink}
            >
              <Search className="size-5" />
            </button>
          </div>

          <Link
            href="/"
            className="font-display text-3xl font-semibold tracking-wide text-primary lg:text-4xl"
          >
            {shopName}
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            {signedIn ? (
              <details className="relative hidden sm:block">
                <summary aria-label="Account" className={`${iconLink} cursor-pointer list-none`}>
                  <User className="size-5" />
                </summary>
                <div className="absolute right-0 z-30 mt-2 w-44 rounded-md border bg-card p-1 text-sm shadow-md">
                  <Link className="block rounded px-3 py-2 hover:bg-muted" href="/account">
                    Profile
                  </Link>
                  <Link className="block rounded px-3 py-2 hover:bg-muted" href="/account/orders">
                    Orders
                  </Link>
                  {role === "admin" ? (
                    <Link className="block rounded px-3 py-2 hover:bg-muted" href="/admin">
                      Admin
                    </Link>
                  ) : null}
                  {clerk && ClerkSignOut ? (
                    <ClerkSignOut />
                  ) : clerk ? null : (
                    <form action={demoSignOut}>
                      <button className="w-full rounded px-3 py-2 text-left hover:bg-muted" type="submit">
                        Sign out
                      </button>
                    </form>
                  )}
                </div>
              </details>
            ) : (
              <Link href="/sign-in" aria-label="Sign in" className={`${iconLink} hidden sm:grid`}>
                <User className="size-5" />
              </Link>
            )}
            <Link href="/wishlist" aria-label="Wishlist" className={iconLink}>
              <Heart className="size-5" />
              <CountBadge count={wishlist.length} />
            </Link>
            <Link href="/cart" aria-label="Bag" className={iconLink}>
              <ShoppingBag className="size-5" />
              <CountBadge count={count} />
            </Link>
          </div>
        </div>

        <nav className="relative hidden justify-center gap-5 text-xs font-medium tracking-[0.1em] uppercase lg:flex xl:gap-7 xl:text-[13px]">
          {navHighlights.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              className={`border-b-2 border-transparent py-3 hover:border-primary hover:text-primary ${i === 0 ? "hidden xl:block" : ""}`}
            >
              {link.label}
            </Link>
          ))}
          <div className="group">
            <Link
              href="/products"
              className="block border-b-2 border-transparent py-3 group-hover:border-primary group-hover:text-primary"
            >
              Shop all
            </Link>
            <div className="invisible absolute inset-x-0 z-30 border-t bg-background opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
              <div className="mx-auto grid max-w-5xl grid-cols-3 gap-10 px-6 py-8 text-sm tracking-normal normal-case">
                <div>
                  <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                    Shop by category
                  </p>
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/products?category=${category.slug}`}
                      className="block py-1.5 font-normal text-muted-foreground hover:text-primary"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
                {navGroups.map((group) => (
                  <div key={group.title}>
                    <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                      {group.title}
                    </p>
                    {group.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block py-1.5 font-normal text-muted-foreground hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/products?category=${category.slug}`}
              className="border-b-2 border-transparent py-3 hover:border-primary hover:text-primary"
            >
              {category.name}
            </Link>
          ))}
        </nav>
      </div>

      {searchOpen ? (
        <div className="border-b bg-background">
          <form action="/products" className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
            <Search className="size-4 text-muted-foreground" />
            <input
              name="q"
              autoFocus
              placeholder="Search for kurtis, suit sets, lehengas..."
              aria-label="Search the shop"
              className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}>
              <X className="size-4" />
            </button>
          </form>
        </div>
      ) : null}

      <DeliveryBar />
    </header>
  );
}
