import { setVariantStock } from "@/actions/admin";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { prisma } from "@/lib/prisma";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const variants = await prisma.productVariant.findMany({
    include: { product: true },
    orderBy: [{ product: { name: "asc" } }, { color: "asc" }, { size: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Inventory</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Set the on-hand quantity for each size and colour. Checkout refuses to sell more than this.
        </p>
        {params.saved ? <p className="mt-2 text-sm">Stock updated.</p> : null}
        {params.error ? <p className="mt-2 text-sm">Enter a whole number, zero or more.</p> : null}
      </div>
      <div className="overflow-x-auto border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs tracking-[0.14em] uppercase">
            <tr>
              <th className="p-3">Piece</th>
              <th>SKU</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => (
              <tr key={variant.id} className="border-t">
                <td className="p-3">
                  {variant.product.name}
                  <span className="block text-xs text-muted-foreground">
                    {variant.color} / {variant.size}
                  </span>
                </td>
                <td>{variant.sku}</td>
                <td>
                  <form action={setVariantStock} className="flex gap-2">
                    <input type="hidden" name="variantId" value={variant.id} />
                    <Input
                      name="stock"
                      type="number"
                      min={0}
                      defaultValue={variant.stock}
                      className="h-9 w-24"
                    />
                    <button className={`${buttonVariants({ variant: "outline" })} h-9 px-3`} type="submit">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
