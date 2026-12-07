import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";

export function CategoryTiles({
  categories,
}: {
  categories: { name: string; slug: string; image: string | null }[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 lg:px-6">
      <SectionHeading title="Shop by category" />
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/products?category=${category.slug}`}
            className="group w-28 shrink-0 text-center sm:w-auto"
          >
            <div className="relative aspect-square overflow-hidden rounded-full bg-muted ring-1 ring-border sm:aspect-[3/4] sm:rounded-lg">
              {category.image ? (
                <Image
                  src={category.image}
                  alt=""
                  fill
                  className="object-cover transition duration-700 group-hover:scale-105"
                  sizes="(min-width: 1024px) 14vw, (min-width: 640px) 25vw, 112px"
                />
              ) : null}
            </div>
            <p className="mt-2 text-sm font-medium">{category.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
