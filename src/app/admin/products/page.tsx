import Link from "next/link";
import { createCategory } from "@/actions/admin";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const products = await prisma.product.findMany({
    include: { category: true, variants: true, images: { take: 1 } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">Products</h1>
          {params.saved ? <p className="mt-2 text-sm">Saved.</p> : null}
          {params.error === "category" ? (
            <p className="mt-2 text-sm">That category already exists, or the name is too short.</p>
          ) : null}
        </div>
        <Link href="/admin/products/new" className={`${buttonVariants()} h-11 px-5`}>
          New product
        </Link>
      </div>
      <form action={createCategory} className="flex max-w-md gap-2">
        <Input name="name" placeholder="New category" className="h-10" />
        <button className={`${buttonVariants({ variant: "outline" })} h-10 px-4`} type="submit">
          Add
        </button>
      </form>
      <div className="overflow-x-auto border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs tracking-[0.14em] uppercase">
            <tr>
              <th className="p-3">Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Flags</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const prices = product.variants.map((variant) => variant.price);
              const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
              return (
                <tr key={product.id} className="border-t">
                  <td className="p-3">
                    <Link href={`/admin/products/${product.id}`} className="underline">
                      {product.name}
                    </Link>
                    <span className="block text-xs text-muted-foreground">{product.slug}</span>
                  </td>
                  <td>{product.category.name}</td>
                  <td>{prices.length ? formatINR(Math.min(...prices)) : "—"}</td>
                  <td>{stock}</td>
                  <td className="text-xs text-muted-foreground">
                    {[
                      product.published ? "Published" : "Hidden",
                      product.featured ? "Featured" : "",
                      product.isNew ? "New" : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
