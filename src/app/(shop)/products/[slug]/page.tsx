import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, FileText, ListChecks, Shirt, Store } from "lucide-react";
import { ProductRail } from "@/components/home/product-rail";
import { ReviewsCarousel } from "@/components/home/reviews-carousel";
import { discountPercent } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { PurchasePanel } from "@/components/store/purchase-panel";
import { RecentlyViewed } from "@/components/store/recently-viewed";
import { reviews } from "@/content/home";
import { getSession } from "@/lib/auth";
import { getProduct, pairWithProducts, relatedProducts } from "@/lib/catalog";
import { appUrl } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, session, settings] = await Promise.all([
    getProduct(slug),
    getSession(),
    getSettings(),
  ]);
  if (!product) notFound();
  const [related, pairWith] = await Promise.all([
    relatedProducts(product.categoryId, product.id),
    pairWithProducts(product.categoryId),
  ]);
  const first = product.variants[0];
  const price = first?.price ?? 0;
  const rating = {
    average: reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length,
    count: reviews.length,
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((image) => image.url),
    sku: first?.sku,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (price / 100).toFixed(2),
      availability: product.variants.some((variant) => variant.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${appUrl()}/products/${product.slug}`,
    },
  };

  const sections = [
    { title: "Product information", icon: FileText, body: product.description },
    {
      title: "Material & care",
      icon: Shirt,
      body: product.details ?? "Gentle wash cold. Dry in shade. Warm iron if needed.",
    },
    {
      title: "Specifications",
      icon: ListChecks,
      rows: [
        ["Category", product.category.name],
        ["Sizes", [...new Set(product.variants.map((variant) => variant.size))].join(", ")],
        ["Colours", [...new Set(product.variants.map((variant) => variant.color))].join(", ")],
        ["HSN code", product.hsn],
        ["GST", `${product.gstRate}% (included in price)`],
      ],
    },
    {
      title: "Seller information",
      icon: Store,
      body: `Sold and shipped by ${settings.shopName}, Mumbai, Maharashtra. Country of origin: India. For any query, write to ${settings.supportEmail}.`,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 pb-24 lg:px-6 lg:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="truncate text-xs text-muted-foreground">
        <Link href="/">Home</Link>
        {" / "}
        <Link href={`/products?category=${product.category.slug}`}>{product.category.name}</Link>
        {" / "}
        <span className="text-foreground">{product.name}</span>
      </p>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
        <ProductGallery
          images={product.images.map((image) => ({ url: image.url, alt: image.alt }))}
          off={discountPercent(price, first?.compareAtPrice ?? null)}
        />
        <div className="lg:sticky lg:top-40 lg:self-start">
          <PurchasePanel
            slug={product.slug}
            name={product.name}
            images={product.images.map((image) => image.url)}
            signedIn={Boolean(session)}
            codEnabled={settings.codEnabled}
            rating={rating}
            variants={product.variants.map((variant) => ({
              id: variant.id,
              sku: variant.sku,
              size: variant.size,
              color: variant.color,
              colorHex: variant.colorHex,
              price: variant.price,
              compareAtPrice: variant.compareAtPrice,
              stock: variant.stock,
            }))}
          />

          <div className="mt-6 divide-y border-y">
            {sections.map((section, i) => (
              <details key={section.title} className="group" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-sm font-medium uppercase">
                  <span className="grid size-8 place-items-center rounded-full bg-secondary">
                    <section.icon className="size-4 text-primary" />
                  </span>
                  <span className="flex-1">{section.title}</span>
                  <ChevronDown className="size-4 transition group-open:rotate-180" />
                </summary>
                <div className="pb-4 pl-11 text-sm leading-6 text-muted-foreground">
                  {section.body ? <p>{section.body}</p> : null}
                  {section.rows ? (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                      {section.rows.map(([label, value]) => (
                        <div key={label} className="contents">
                          <dt>{label}</dt>
                          <dd className="text-foreground">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>

      <ProductRail title="Pair it with" products={pairWith} className="pt-14" />
      <ProductRail
        title="You may also like"
        href={`/products?category=${product.category.slug}`}
        products={related}
        className="pt-14"
      />
      <RecentlyViewed slug={product.slug} />
      <div id="reviews">
        <ReviewsCarousel reviews={reviews} title="What customers say" className="pt-14" />
      </div>
    </div>
  );
}
