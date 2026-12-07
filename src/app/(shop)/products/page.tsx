import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { MobileFilterBar, SortSelect } from "@/components/store/listing-controls";
import { ProductCard } from "@/components/store/product-card";
import { priceBands } from "@/content/home";
import { listProducts, type CatalogFilters } from "@/lib/catalog";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = { title: "Shop" };

function hrefFor(current: CatalogFilters, updates: CatalogFilters) {
  const params = new URLSearchParams();
  const merged: CatalogFilters = { ...current, ...updates };
  if (!("page" in updates)) delete merged.page;
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

function FilterPanel({
  filters,
  catalog,
}: {
  filters: CatalogFilters;
  catalog: Awaited<ReturnType<typeof listProducts>>;
}) {
  const option = (active: boolean) =>
    `flex items-center gap-2.5 py-1.5 text-sm ${active ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground"}`;
  const box = (active: boolean) =>
    `size-4 shrink-0 rounded-sm border ${active ? "border-primary bg-primary" : "border-input"}`;

  return (
    <div className="divide-y">
      <details open className="group py-4">
        <summary className="cursor-pointer list-none text-xs font-semibold tracking-[0.14em] uppercase">
          Category
        </summary>
        <div className="mt-3">
          {catalog.categories.map((category) => {
            const active = filters.category === category.slug;
            return (
              <Link
                key={category.id}
                href={hrefFor(filters, { category: active ? undefined : category.slug })}
                className={option(active)}
              >
                <span className={box(active)} />
                {category.name}
              </Link>
            );
          })}
        </div>
      </details>
      <details open className="py-4">
        <summary className="cursor-pointer list-none text-xs font-semibold tracking-[0.14em] uppercase">
          Price
        </summary>
        <div className="mt-3">
          {priceBands.map((band) => {
            const active = filters.maxPrice === String(band.maxPrice);
            return (
              <Link
                key={band.maxPrice}
                href={hrefFor(filters, { maxPrice: active ? undefined : String(band.maxPrice) })}
                className={option(active)}
              >
                <span className={box(active)} />
                Under ₹{band.label}
              </Link>
            );
          })}
        </div>
      </details>
      <details open className="py-4">
        <summary className="cursor-pointer list-none text-xs font-semibold tracking-[0.14em] uppercase">
          Size
        </summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {catalog.sizes.map((size) => {
            const active = filters.size === size;
            return (
              <Link
                key={size}
                href={hrefFor(filters, { size: active ? undefined : size })}
                className={`grid h-9 min-w-11 place-items-center rounded-md border px-2 text-sm ${active ? "border-primary bg-primary text-primary-foreground" : "hover:border-foreground"}`}
              >
                {size}
              </Link>
            );
          })}
        </div>
      </details>
      <details open className="py-4">
        <summary className="cursor-pointer list-none text-xs font-semibold tracking-[0.14em] uppercase">
          Colour
        </summary>
        <div className="mt-3">
          {catalog.colors.map((color) => {
            const active = filters.color === color;
            return (
              <Link
                key={color}
                href={hrefFor(filters, { color: active ? undefined : color })}
                className={option(active)}
              >
                <span className={box(active)} />
                {color}
              </Link>
            );
          })}
        </div>
      </details>
    </div>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<CatalogFilters>;
}) {
  const filters = await searchParams;
  const catalog = await listProducts(filters);
  const categoryName = catalog.categories.find((category) => category.slug === filters.category)?.name;
  const title = filters.q ? `Results for "${filters.q}"` : (categoryName ?? "All clothing");

  type Chip = { label: string; clear: CatalogFilters };
  const chips = ([
    categoryName ? { label: categoryName, clear: { category: undefined } } : null,
    filters.size ? { label: `Size ${filters.size}`, clear: { size: undefined } } : null,
    filters.color ? { label: filters.color, clear: { color: undefined } } : null,
    filters.maxPrice
      ? { label: `Under ${formatINR(Number(filters.maxPrice))}`, clear: { maxPrice: undefined } }
      : null,
    filters.q ? { label: `"${filters.q}"`, clear: { q: undefined } } : null,
  ] as (Chip | null)[]).filter((chip): chip is Chip => chip !== null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
      <p className="text-xs text-muted-foreground">
        <Link href="/">Home</Link> / <span className="text-foreground">{title}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-medium">
          {title} <span className="text-sm font-normal text-muted-foreground">({catalog.total})</span>
        </h1>
        <SortSelect className="hidden rounded-md border px-3 py-2 lg:flex" />
      </div>

      {chips.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.label}
              href={hrefFor(filters, chip.clear)}
              className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs text-primary"
            >
              {chip.label}
              <X className="size-3" />
            </Link>
          ))}
          <Link href="/products" className="text-xs underline underline-offset-4">
            Clear all
          </Link>
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-40">
            <FilterPanel filters={filters} catalog={catalog} />
          </div>
        </aside>

        <div>
          {catalog.products.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:gap-x-5">
              {catalog.products.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-sm text-muted-foreground">Nothing matches those filters.</p>
              <Link href="/products" className="mt-3 inline-block text-sm text-primary underline">
                Clear filters
              </Link>
            </div>
          )}

          {catalog.pages > 1 ? (
            <div className="mt-10 flex items-center justify-center gap-2 text-sm">
              {Array.from({ length: catalog.pages }, (_, i) => i + 1).map((page) => (
                <Link
                  key={page}
                  href={hrefFor(filters, { page: String(page) })}
                  className={`grid size-9 place-items-center rounded-md border ${page === catalog.page ? "border-primary bg-primary text-primary-foreground" : ""}`}
                >
                  {page}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <MobileFilterBar active={chips.length}>
        <FilterPanel filters={filters} catalog={catalog} />
      </MobileFilterBar>
    </div>
  );
}
