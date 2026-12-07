import { SectionHeading } from "@/components/home/section-heading";
import { ProductCard, type ProductCardModel } from "@/components/store/product-card";

export function ProductRail({
  title,
  subtitle,
  href,
  products,
  className = "mx-auto max-w-7xl px-4 pt-14 lg:px-6",
}: {
  title: string;
  subtitle?: string;
  href?: string;
  products: ProductCardModel[];
  className?: string;
}) {
  if (!products.length) return null;
  return (
    <section className={className}>
      <SectionHeading title={title} subtitle={subtitle} href={href} />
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
