"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Copy, MapPin, RotateCcw, Share2, Truck } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";
import { addToCart } from "@/actions/cart";
import { Stars } from "@/components/home/reviews-carousel";
import { PincodeDialog } from "@/components/store/pincode-dialog";
import { SizeChartDialog } from "@/components/store/size-chart-dialog";
import { WishlistHeart } from "@/components/store/wishlist-heart";
import { coupons } from "@/content/home";
import { writeGuestCart, readGuestCart } from "@/lib/guest-cart";
import { formatINR } from "@/lib/format";
import { usePincode } from "@/lib/local-store";

type Variant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
};

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"];

function sizeRank(size: string) {
  const index = SIZE_ORDER.indexOf(size);
  return index === -1 ? SIZE_ORDER.length : index;
}

function deliveryDate(pincode: string) {
  const days = 3 + (Number(pincode[0]) % 3);
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function PurchasePanel({
  slug,
  name,
  variants,
  images,
  signedIn,
  codEnabled,
  rating,
}: {
  slug: string;
  name: string;
  variants: Variant[];
  images: string[];
  signedIn: boolean;
  codEnabled: boolean;
  rating: { average: number; count: number };
}) {
  const router = useRouter();
  const pincode = usePincode();
  const [pincodeOpen, setPincodeOpen] = useState(false);
  const colors = [...new Map(variants.map((variant) => [variant.color, variant])).values()];
  const firstInStock = variants.find((variant) => variant.stock > 0) ?? variants[0];
  const [color, setColor] = useState(firstInStock?.color ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const sizes = [
    ...new Set(variants.filter((variant) => variant.color === color).map((variant) => variant.size)),
  ].sort((a, b) => sizeRank(a) - sizeRank(b));
  const selected = size
    ? variants.find((variant) => variant.color === color && variant.size === size)
    : undefined;
  const display = selected ?? variants.find((variant) => variant.color === color) ?? variants[0];
  if (!display) return null;
  const off =
    display.compareAtPrice && display.compareAtPrice > display.price
      ? Math.round(((display.compareAtPrice - display.price) / display.compareAtPrice) * 100)
      : 0;
  const soldOut = !variants.some((variant) => variant.color === color && variant.stock > 0);
  const eta = pincode ? deliveryDate(pincode) : null;

  async function add() {
    if (!selected) {
      toast.error("Please select a size");
      document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (selected.stock < 1) return;
    setPending(true);
    if (signedIn) {
      const result = await addToCart(selected.id, 1);
      setPending(false);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Added to your bag");
      router.refresh();
      return;
    }

    const current = readGuestCart().filter((item) => item.variantId !== selected.id);
    const existing = readGuestCart().find((item) => item.variantId === selected.id);
    const next = Math.min(selected.stock, (existing?.quantity ?? 0) + 1);
    writeGuestCart([...current, { variantId: selected.id, quantity: next }]);
    setPending(false);
    toast.success("Added to your bag");
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: name, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  }

  const label = soldOut ? "Sold out" : pending ? "Adding..." : "Add to cart";

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-xl leading-snug font-medium sm:text-2xl">{name}</h1>
        <button type="button" aria-label="Share this product" onClick={share} className="mt-1 shrink-0">
          <Share2 className="size-5" />
        </button>
      </div>
      {rating.count ? (
        <a href="#reviews" className="mt-2 flex items-center gap-2 text-sm">
          <Stars rating={rating.average} />
          <span>{rating.average.toFixed(1)}</span>
          <span className="text-muted-foreground">({rating.count})</span>
        </a>
      ) : null}
      <p className="mt-2 text-xs text-muted-foreground">SKU: {display.sku}</p>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y py-4">
        {off ? (
          <span className="text-muted-foreground line-through">{formatINR(display.compareAtPrice!)}</span>
        ) : null}
        <span className="text-2xl font-semibold">{formatINR(display.price)}</span>
        {off ? <span className="text-sm font-semibold text-sale">{off}% OFF</span> : null}
        <span className="text-xs text-muted-foreground">Inclusive of all taxes</span>
      </div>

      <div id="size-picker" className="mt-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">
            Size:{selected ? <span className="ml-1 font-normal">{selected.size}</span> : null}
          </p>
          <SizeChartDialog />
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {sizes.map((option) => {
            const variant = variants.find((item) => item.color === color && item.size === option);
            const unavailable = !variant || variant.stock < 1;
            const low = variant && variant.stock > 0 && variant.stock <= 3;
            return (
              <button
                key={option}
                type="button"
                disabled={unavailable}
                onClick={() => setSize(option)}
                className={cn(
                  "relative flex min-h-16 flex-col items-center justify-center rounded-md border px-1 py-2 text-sm transition",
                  size === option ? "border-primary bg-secondary text-primary" : "hover:border-foreground",
                  unavailable && "cursor-not-allowed text-muted-foreground line-through opacity-50",
                )}
              >
                <span className="font-medium">{option}</span>
                {eta && !unavailable ? (
                  <span className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Truck className="size-3 text-primary" /> By {eta}
                  </span>
                ) : null}
                {low ? <span className="mt-0.5 text-[10px] text-sale">Only {variant.stock} left</span> : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium">
          Colour: <span className="font-normal">{color}</span>
        </p>
        <div className="mt-3 flex gap-3">
          {colors.map((option, i) => (
            <button
              key={option.color}
              type="button"
              aria-pressed={option.color === color}
              onClick={() => {
                setColor(option.color);
                setSize(null);
              }}
              className={cn(
                "w-24 overflow-hidden rounded-md border text-xs transition",
                option.color === color ? "border-primary ring-1 ring-primary" : "opacity-80 hover:opacity-100",
              )}
            >
              <span className="relative block aspect-[3/4] bg-muted">
                {images.length ? (
                  <Image src={images[i % images.length]} alt="" fill className="object-cover" sizes="96px" />
                ) : null}
              </span>
              <span className="flex items-center justify-center gap-1.5 py-1.5">
                <span className="size-2.5 rounded-full border" style={{ backgroundColor: option.colorHex }} />
                {option.color}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 hidden gap-3 lg:flex">
        <button
          type="button"
          disabled={pending || soldOut}
          onClick={add}
          className="h-12 flex-1 rounded-md bg-primary text-sm font-semibold tracking-[0.12em] text-primary-foreground uppercase disabled:opacity-50"
        >
          {label}
        </button>
        <WishlistHeart slug={slug} className="size-12 rounded-md border" iconClassName="size-5" />
      </div>

      <div className="mt-7">
        <p className="text-sm font-medium">Apply offers! ({coupons.length})</p>
        <div className="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="flex w-[85%] shrink-0 snap-start items-center justify-between gap-3 rounded-lg border border-dashed border-primary/50 bg-blush/60 p-4 sm:w-80"
            >
              <p className="text-xs font-medium text-primary uppercase">{coupon.text}</p>
              <button
                type="button"
                aria-label={`Copy coupon code ${coupon.code}`}
                onClick={() => {
                  navigator.clipboard.writeText(coupon.code).then(() => toast.success(`${coupon.code} copied`));
                }}
                className="flex shrink-0 items-center gap-1.5 rounded-md border border-dashed border-primary/60 bg-background px-2.5 py-1.5 text-xs font-semibold text-primary"
              >
                <Copy className="size-3.5" /> {coupon.code}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <p className="flex items-start gap-2 text-sm">
            <MapPin className="mt-0.5 size-4 text-primary" />
            <span>
              {pincode ? "Delivering to:" : "Check delivery"}
              <span className="block font-medium">{pincode || "Enter your pin code"}</span>
            </span>
          </p>
          <button
            type="button"
            onClick={() => setPincodeOpen(true)}
            className="text-xs font-semibold tracking-[0.1em] text-primary uppercase"
          >
            {pincode ? "Change" : "Check"}
          </button>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0">
          {[
            {
              icon: Truck,
              title: eta ? `Delivery by ${eta}` : "Fast delivery",
              text: "Free shipping on qualifying orders",
            },
            ...(codEnabled
              ? [{ icon: Banknote, title: "Cash on delivery", text: "Pay when your order arrives" }]
              : []),
            { icon: RotateCcw, title: "Easy 7-day returns", text: "Free returns on unworn pieces" },
          ].map((card) => (
            <div key={card.title} className="flex w-[70%] shrink-0 snap-start items-start gap-3 rounded-lg border p-4 lg:w-auto">
              <card.icon className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium">{card.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{card.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <button
          type="button"
          disabled={pending || soldOut}
          onClick={add}
          className="h-12 flex-1 rounded-md bg-primary text-sm font-semibold tracking-[0.12em] text-primary-foreground uppercase disabled:opacity-50"
        >
          {label}
        </button>
        <WishlistHeart slug={slug} className="size-12 rounded-md border" iconClassName="size-5" />
      </div>

      <PincodeDialog open={pincodeOpen} onOpenChange={setPincodeOpen} />
    </div>
  );
}
