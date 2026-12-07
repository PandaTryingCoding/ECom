import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";

export function SizeTiles({ sizes }: { sizes: string[] }) {
  return (
    <section className="mt-14 bg-secondary/70 py-12">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <SectionHeading title="Shop by size" subtitle="Every style, made for every body" />
        <div className="no-scrollbar -mx-4 flex justify-start gap-4 overflow-x-auto px-4 sm:justify-center">
          {sizes.map((size) => (
            <Link
              key={size}
              href={`/products?size=${size}`}
              className="grid size-20 shrink-0 place-items-center rounded-full border-2 border-primary/20 bg-background text-lg font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-primary-foreground sm:size-24"
            >
              {size}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
