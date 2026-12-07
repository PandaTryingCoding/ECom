"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { isIndianState } from "@/lib/india";
import { ORDER_STATUSES } from "@/lib/order-status";
import { transitionOrderStatus } from "@/lib/orders";
import { rupeesToPaise, slugify } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(1),
  details: z.string().trim().optional(),
  hsn: z.string().trim().min(4),
  gstRate: z.number().int().min(0).max(28),
  categoryId: z.string().min(1),
  featured: z.boolean(),
  isNew: z.boolean(),
  published: z.boolean(),
  images: z
    .array(z.object({ url: z.string().trim().url(), alt: z.string().trim().min(1) }))
    .min(1),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        size: z.string().trim().min(1),
        color: z.string().trim().min(1),
        colorHex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
        sku: z.string().trim().min(1),
        priceRupees: z.number().positive(),
        compareAtRupees: z.number().positive().nullable(),
        stock: z.number().int().min(0),
      }),
    )
    .min(1),
});

export async function saveProduct(input: unknown) {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Check the product fields and try again." };
  }
  const data = parsed.data;
  const slugOwner = await prisma.product.findUnique({ where: { slug: data.slug } });
  if (slugOwner && slugOwner.id !== data.id) {
    return { ok: false as const, error: "Another product already uses that slug." };
  }

  const skus = data.variants.map((variant) => variant.sku);
  if (new Set(skus).size !== skus.length) {
    return { ok: false as const, error: "Each variant needs its own SKU." };
  }

  try {
    const product = await prisma.$transaction(async (tx) => {
      const saved = data.id
        ? await tx.product.update({
            where: { id: data.id },
            data: {
              name: data.name,
              slug: data.slug,
              description: data.description,
              details: data.details || null,
              hsn: data.hsn,
              gstRate: data.gstRate,
              categoryId: data.categoryId,
              featured: data.featured,
              isNew: data.isNew,
              published: data.published,
            },
          })
        : await tx.product.create({
            data: {
              name: data.name,
              slug: data.slug,
              description: data.description,
              details: data.details || null,
              hsn: data.hsn,
              gstRate: data.gstRate,
              categoryId: data.categoryId,
              featured: data.featured,
              isNew: data.isNew,
              published: data.published,
            },
          });

      await tx.productImage.deleteMany({ where: { productId: saved.id } });
      await tx.productImage.createMany({
        data: data.images.map((image, index) => ({
          productId: saved.id,
          url: image.url,
          alt: image.alt,
          sort: index,
        })),
      });

      const keepIds = data.variants.flatMap((variant) =>
        variant.id ? [variant.id] : [],
      );
      await tx.productVariant.deleteMany({
        where: { productId: saved.id, id: { notIn: keepIds } },
      });

      for (const variant of data.variants) {
        const values = {
          size: variant.size,
          color: variant.color,
          colorHex: variant.colorHex,
          sku: variant.sku,
          price: rupeesToPaise(variant.priceRupees),
          compareAtPrice: variant.compareAtRupees
            ? rupeesToPaise(variant.compareAtRupees)
            : null,
          stock: variant.stock,
        };
        if (variant.id) {
          await tx.productVariant.update({ where: { id: variant.id }, data: values });
        } else {
          await tx.productVariant.create({
            data: { ...values, productId: saved.id },
          });
        }
      }

      return saved;
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${product.slug}`);
    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    return { ok: true as const, id: product.id };
  } catch {
    return {
      ok: false as const,
      error: "Could not save. Check that every SKU is unique.",
    };
  }
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const slug = slugify(name);
  if (name.length < 2 || !slug) redirect("/admin/products?error=category");
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) redirect("/admin/products?error=category");
  const count = await prisma.category.count();
  await prisma.category.create({ data: { name, slug, sort: count + 1 } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products?saved=category");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) redirect("/admin/products");
  await prisma.product.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${product.slug}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function uploadProductImage(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false as const, error: "Choose an image." };
  }
  return uploadImage(file);
}

export async function setVariantStock(formData: FormData) {
  await requireAdmin();
  const variantId = String(formData.get("variantId") ?? "");
  const stock = Number(formData.get("stock"));
  if (!Number.isInteger(stock) || stock < 0) {
    redirect("/admin/inventory?error=stock");
  }
  await prisma.productVariant.update({
    where: { id: variantId },
    data: { stock },
  });
  revalidatePath("/admin/inventory");
  revalidatePath("/admin");
  revalidatePath("/products");
  redirect("/admin/inventory?saved=1");
}

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    redirect(`/admin/orders/${orderId}?error=status`);
  }
  const result = await transitionOrderStatus(
    orderId,
    status as (typeof ORDER_STATUSES)[number],
  );
  if (!result.ok) redirect(`/admin/orders/${orderId}?error=stock`);
  redirect(`/admin/orders/${orderId}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const shopState = String(formData.get("shopState") ?? "");
  if (!isIndianState(shopState)) redirect("/admin/settings?error=state");
  const freeShippingThreshold = Math.round(
    Number(formData.get("freeShippingThreshold")) * 100,
  );
  const shippingFee = Math.round(Number(formData.get("shippingFee")) * 100);
  if (
    !Number.isFinite(freeShippingThreshold) ||
    !Number.isFinite(shippingFee) ||
    freeShippingThreshold < 0 ||
    shippingFee < 0
  ) {
    redirect("/admin/settings?error=money");
  }

  await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {
      shopName: String(formData.get("shopName") ?? "Janaya").trim() || "Janaya",
      shopState,
      announcement: String(formData.get("announcement") ?? ""),
      announcementEnabled: formData.get("announcementEnabled") === "on",
      heroEyebrow: String(formData.get("heroEyebrow") ?? ""),
      heroTitle: String(formData.get("heroTitle") ?? ""),
      heroSubtitle: String(formData.get("heroSubtitle") ?? ""),
      heroImage: String(formData.get("heroImage") ?? ""),
      heroCta: String(formData.get("heroCta") ?? "Shop the edit"),
      heroCtaHref: String(formData.get("heroCtaHref") ?? "/products"),
      codEnabled: formData.get("codEnabled") === "on",
      freeShippingThreshold,
      shippingFee,
      maintenanceMode: formData.get("maintenanceMode") === "on",
      supportEmail: String(formData.get("supportEmail") ?? ""),
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
