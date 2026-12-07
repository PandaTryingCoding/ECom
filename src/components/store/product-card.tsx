import Image from "next/image";
import Link from "next/link";
import { WishlistHeart } from "@/components/store/wishlist-heart";
import { formatINR } from "@/lib/format";

export type ProductCardModel = {
  slug: string;
  name: string;
  category: string;
  isNew: boolean;
  image: string | null;
  hoverImage?: string | null;
  alt: string;
  price: number;
  compareAtPrice: number | null;
};

export function discountPercent(price: number, compareAtPrice: number | null) {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function ProductCard({ product }: { product: ProductCardModel }) {
  const off = discountPercent(product.price, product.compareAtPrice);

  return (
    <div className="group relative">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.alt}
              fill
              className="object-cover transition duration-700 group-hover:scale-[1.03]"
              sizes="(min-width: 1024px) 25vw, 50vw"
            />
          ) : null}
          {product.hoverImage ? (
            <Image
              src={product.hoverImage}
              alt=""
              fill
              className="object-cover opacity-0 transition duration-500 group-hover:opacity-100"
              sizes="(min-width: 1024px) 25vw, 50vw"
            />
          ) : null}
          {product.isNew ? (
            <span className="absolute top-2 left-2 rounded-sm bg-white/90 px-1.5 py-0.5 text-[10px] font-medium tracking-wider uppercase">
              New
            </span>
          ) : null}
        </div>
        <div className="mt-2 space-y-1 px-0.5">
          <p className="truncate text-sm">{product.name}</p>
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-medium">{formatINR(product.price)}</span>
            {off ? (
              <>
                <span className="text-xs text-muted-foreground line-through">
                  {formatINR(product.compareAtPrice!)}
                </span>
                <span className="text-xs font-medium text-sale">{off}% OFF</span>
              </>
            ) : null}
          </p>
        </div>
      </Link>
      <WishlistHeart
        slug={product.slug}
        className="absolute top-2 right-2 size-8 rounded-full bg-white/90 shadow-sm"
      />
    </div>
  );
}
