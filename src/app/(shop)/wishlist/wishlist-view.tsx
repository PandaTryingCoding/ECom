"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductGrid, useProductsBySlugs } from "@/components/store/product-list-by-slugs";
import { useWishlist } from "@/lib/local-store";

export function WishlistView() {
  const wishlist = useWishlist();
  const { loading, products } = useProductsBySlugs(wishlist);
  const visible = products.filter((product) => wishlist.includes(product.slug));

  if (!wishlist.length) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-secondary">
          <Heart className="size-7 text-primary" />
        </span>
        <h2 className="mt-5 text-lg font-medium">Your wishlist is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Tap the heart on any piece to save it here for later.
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-md bg-primary px-6 py-3 text-xs font-semibold tracking-[0.14em] text-primary-foreground uppercase"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted-foreground">
        {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved on this device
      </p>
      {loading && !visible.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((slug) => (
            <div key={slug} className="aspect-[3/4] animate-pulse rounded-md bg-muted" />
          ))}
        </div>
      ) : (
        <ProductGrid products={visible} />
      )}
    </div>
  );
}
