import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";
import type { PriceBand } from "@/content/home";

export function PriceBands({ bands }: { bands: PriceBand[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
      <SectionHeading title="Prices you'll love" subtitle="Find your favourites at every budget" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        {bands.map((band) => (
          <Link
            key={band.maxPrice}
            href={`/products?maxPrice=${band.maxPrice}`}
            className={`${band.tone} group flex aspect-[4/3] flex-col items-center justify-center rounded-xl text-primary transition hover:-translate-y-0.5 hover:shadow-md`}
          >
            <span className="text-xs font-medium tracking-[0.2em] uppercase">Under</span>
            <span className="mt-1 text-3xl font-semibold sm:text-4xl">₹{band.label}</span>
            <span className="mt-2 text-xs underline underline-offset-4 opacity-0 transition group-hover:opacity-100">
              Shop now
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
