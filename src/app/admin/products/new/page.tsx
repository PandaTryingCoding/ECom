import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sort: "asc" } });

  return (
    <div>
      <h1 className="font-serif text-4xl">New product</h1>
      <div className="mt-8">
        <ProductForm categories={categories.map((category) => ({ id: category.id, name: category.name }))} />
      </div>
    </div>
  );
}
