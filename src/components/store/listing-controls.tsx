"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const sortOptions = [
  { value: "newest", label: "What's new" },
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export function SortSelect({ className = "" }: { className?: string }) {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <label className={`relative flex items-center gap-2 text-sm ${className}`}>
      <ArrowUpDown className="size-4" />
      <span className="sr-only">Sort</span>
      <select
        value={params.get("sort") ?? "newest"}
        onChange={(event) => {
          const next = new URLSearchParams(params.toString());
          next.set("sort", event.target.value);
          next.delete("page");
          router.push(`/products?${next.toString()}`);
        }}
        className="cursor-pointer appearance-none bg-transparent pr-2 text-sm font-medium tracking-[0.1em] uppercase outline-none"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function MobileFilterBar({ children, active }: { children: React.ReactNode; active: number }) {
  return (
    <div className="sticky bottom-16 z-30 grid grid-cols-2 border-y bg-background lg:hidden">
      <Sheet>
        <SheetTrigger
          render={<button type="button" />}
          className="flex items-center justify-center gap-2 border-r py-3.5 text-sm font-medium tracking-[0.1em] uppercase"
        >
          <SlidersHorizontal className="size-4" />
          Filter{active ? ` (${active})` : ""}
        </SheetTrigger>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl p-5">
          <SheetTitle className="text-base font-medium tracking-[0.12em] uppercase">Filters</SheetTitle>
          {children}
        </SheetContent>
      </Sheet>
      <SortSelect className="justify-center py-3.5" />
    </div>
  );
}
