"use client";

import { useEffect } from "react";
import { ProductCard } from "@/components/store/product-card";
import { useProductsBySlugs } from "@/components/store/product-list-by-slugs";
import { rememberViewed, useRecentlyViewed } from "@/lib/local-store";

export function RecentlyViewed({ slug }: { slug: string }) {
  const recent = useRecentlyViewed();
  const others = recent.filter((item) => item !== slug).slice(0, 8);
  const { products } = useProductsBySlugs(others);

  useEffect(() => {
    rememberViewed(slug);
  }, [slug]);

  if (!products.length) return null;

  return (
    <section className="mt-14">
      <h2 className="mb-5 text-center text-lg font-medium tracking-[0.14em] uppercase">Recently viewed</h2>
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:px-0">
        {products.map((product) => (
          <div key={product.slug} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
