import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <h1 className="text-2xl font-medium tracking-[0.12em] uppercase">My wishlist</h1>
      <div className="mt-6">
        <WishlistView />
      </div>
    </div>
  );
}
