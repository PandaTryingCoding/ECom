import { notFound } from "next/navigation";
import { deleteProduct } from "@/actions/admin";
import { ProductForm } from "@/components/admin/product-form";
import { buttonVariants } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sort: "asc" } }, variants: true },
    }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-serif text-4xl">{product.name}</h1>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <button className={`${buttonVariants({ variant: "destructive" })} h-9 px-3`} type="submit">
            Delete
          </button>
        </form>
      </div>
      <ProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          details: product.details ?? "",
          hsn: product.hsn,
          gstRate: product.gstRate,
          categoryId: product.categoryId,
          featured: product.featured,
          isNew: product.isNew,
          published: product.published,
          images: product.images.map((image) => ({ url: image.url, alt: image.alt })),
          variants: product.variants.map((variant) => ({
            id: variant.id,
            size: variant.size,
            color: variant.color,
            colorHex: variant.colorHex,
            sku: variant.sku,
            priceRupees: variant.price / 100,
            compareAtRupees: variant.compareAtPrice ? variant.compareAtPrice / 100 : null,
            stock: variant.stock,
          })),
        }}
      />
    </div>
  );
}
