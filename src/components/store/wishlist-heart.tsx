"use client";

import { Heart } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";
import { toggleWishlist, useWishlist } from "@/lib/local-store";

export function WishlistHeart({
  slug,
  className,
  iconClassName,
}: {
  slug: string;
  className?: string;
  iconClassName?: string;
}) {
  const wishlist = useWishlist();
  const saved = wishlist.includes(slug);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      onClick={() => {
        const added = toggleWishlist(slug);
        toast.success(added ? "Saved to your wishlist" : "Removed from your wishlist");
      }}
      className={cn("grid place-items-center", className)}
    >
      <Heart
        className={cn(
          "size-4 transition",
          saved ? "fill-primary text-primary" : "text-foreground",
          iconClassName,
        )}
      />
    </button>
  );
}
