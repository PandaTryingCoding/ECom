import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"];

const productInclude = {
  images: { orderBy: { sort: "asc" } },
  variants: { orderBy: { price: "asc" } },
  category: true,
} satisfies Prisma.ProductInclude;

export type CatalogFilters = {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
};

export function cardFromProduct(
  product: Prisma.ProductGetPayload<{ include: typeof productInclude }>,
) {
  const variant = product.variants[0];
  return {
    slug: product.slug,
    name: product.name,
    category: product.category.name,
    isNew: product.isNew,
    image: product.images[0]?.url ?? null,
    hoverImage: product.images[1]?.url ?? null,
    alt: product.images[0]?.alt ?? product.name,
    price: variant?.price ?? 0,
    compareAtPrice: variant?.compareAtPrice ?? null,
  };
}

export async function listProducts(filters: CatalogFilters) {
  const pageSize = 12;
  const page = Math.max(1, Number(filters.page) || 1);
  const variantFilter: Prisma.ProductVariantWhereInput = {};
  if (filters.size) variantFilter.size = filters.size;
  if (filters.color) variantFilter.color = filters.color;
  const minPrice = Number(filters.minPrice) || 0;
  const maxPrice = Number(filters.maxPrice) || 0;
  if (minPrice || maxPrice) {
    variantFilter.price = {
      ...(minPrice ? { gte: minPrice } : {}),
      ...(maxPrice ? { lte: maxPrice } : {}),
    };
  }
  const hasVariantFilter = Object.keys(variantFilter).length > 0;

  const where: Prisma.ProductWhereInput = {
    published: true,
    ...(filters.category ? { category: { slug: filters.category } } : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(hasVariantFilter ? { variants: { some: variantFilter } } : {}),
  };

  const [products, categories, facetRows] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
    prisma.productVariant.findMany({
      where: { product: { published: true } },
      select: { size: true, color: true },
    }),
  ]);

  const sorted = [...products].sort((a, b) => {
    const aPrice = a.variants[0]?.price ?? 0;
    const bPrice = b.variants[0]?.price ?? 0;
    if (filters.sort === "price-asc") return aPrice - bPrice;
    if (filters.sort === "price-desc") return bPrice - aPrice;
    if (filters.sort === "featured") {
      return Number(b.featured) - Number(a.featured);
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  const total = sorted.length;
  const slice = sorted.slice((page - 1) * pageSize, page * pageSize);
  const sizes = [...new Set(facetRows.map((row) => row.size))].sort((a, b) => {
    const ai = SIZE_ORDER.indexOf(a);
    const bi = SIZE_ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
  const colors = [...new Set(facetRows.map((row) => row.color))].sort();

  return {
    products: slice.map(cardFromProduct),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    categories,
    sizes,
    colors,
  };
}

export async function getProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, published: true },
    include: productInclude,
  });
}

export async function relatedProducts(categoryId: string, productId: string) {
  const products = await prisma.product.findMany({
    where: { published: true, categoryId, id: { not: productId } },
    include: productInclude,
    take: 4,
    orderBy: { createdAt: "desc" },
  });
  return products.map(cardFromProduct);
}

export async function pairWithProducts(categoryId: string) {
  const products = await prisma.product.findMany({
    where: { published: true, categoryId: { not: categoryId } },
    include: productInclude,
    take: 4,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  return products.map(cardFromProduct);
}

export async function productsBySlugs(slugs: string[]) {
  if (!slugs.length) return [];
  const products = await prisma.product.findMany({
    where: { published: true, slug: { in: slugs } },
    include: productInclude,
  });
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  return slugs.flatMap((slug) => {
    const product = bySlug.get(slug);
    return product ? [cardFromProduct(product)] : [];
  });
}

export async function homeCollections() {
  const [featured, newest, categories] = await Promise.all([
    prisma.product.findMany({
      where: { published: true, featured: true },
      include: productInclude,
      take: 8,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.product.findMany({
      where: { published: true, isNew: true },
      include: productInclude,
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      orderBy: { sort: "asc" },
      include: {
        products: {
          where: { published: true },
          take: 1,
          include: { images: { orderBy: { sort: "asc" }, take: 1 } },
        },
      },
    }),
  ]);

  return {
    featured: featured.map(cardFromProduct),
    newest: newest.map(cardFromProduct),
    categories: categories.map((category) => ({
      name: category.name,
      slug: category.slug,
      image: category.products[0]?.images[0]?.url ?? null,
    })),
  };
}
