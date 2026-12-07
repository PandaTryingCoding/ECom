"use client";

import { useEffect, useState } from "react";
import { ProductCard, type ProductCardModel } from "@/components/store/product-card";

export function useProductsBySlugs(slugs: string[]) {
  const key = slugs.join(",");
  const [result, setResult] = useState<{ key: string; products: ProductCardModel[] } | null>(null);

  useEffect(() => {
    if (!key) return;
    let active = true;
    fetch(`/api/products?slugs=${encodeURIComponent(key)}`)
      .then((response) => response.json() as Promise<{ products: ProductCardModel[] }>)
      .then((data) => {
        if (active) setResult({ key, products: data.products });
      })
      .catch(() => {
        if (active) setResult({ key, products: [] });
      });
    return () => {
      active = false;
    };
  }, [key]);

  if (!key) return { loading: false, products: [] as ProductCardModel[] };
  if (!result || result.key !== key) {
    return { loading: true, products: result?.products ?? [] };
  }
  return { loading: false, products: result.products };
}

export function ProductGrid({ products }: { products: ProductCardModel[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}
