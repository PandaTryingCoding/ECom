"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveProduct, uploadProductImage } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/format";

type VariantDraft = {
  id?: string;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  priceRupees: number;
  compareAtRupees: number | null;
  stock: number;
};

type ImageDraft = { url: string; alt: string };

export function ProductForm({
  categories,
  initial,
}: {
  categories: { id: string; name: string }[];
  initial?: {
    id: string;
    name: string;
    slug: string;
    description: string;
    details: string;
    hsn: string;
    gstRate: number;
    categoryId: string;
    featured: boolean;
    isNew: boolean;
    published: boolean;
    images: ImageDraft[];
    variants: VariantDraft[];
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [hsn, setHsn] = useState(initial?.hsn ?? "6204");
  const [gstRate, setGstRate] = useState(initial?.gstRate ?? 5);
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [isNew, setIsNew] = useState(initial?.isNew ?? true);
  const [published, setPublished] = useState(initial?.published ?? true);
  const [images, setImages] = useState<ImageDraft[]>(
    initial?.images ?? [{ url: "", alt: "" }],
  );
  const [variants, setVariants] = useState<VariantDraft[]>(
    initial?.variants ?? [
      {
        size: "M",
        color: "Ink",
        colorHex: "#1c1915",
        sku: "",
        priceRupees: 1999,
        compareAtRupees: null,
        stock: 5,
      },
    ],
  );
  const [pending, setPending] = useState(false);

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((current) =>
      current.map((variant, itemIndex) =>
        itemIndex === index ? { ...variant, ...patch } : variant,
      ),
    );
  }

  async function onUpload(file: File) {
    const body = new FormData();
    body.set("file", file);
    const result = await uploadProductImage(body);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setImages((current) => [...current, { url: result.url, alt: name || "Product image" }]);
    toast.success("Image uploaded");
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const result = await saveProduct({
      id: initial?.id,
      name,
      slug,
      description,
      details,
      hsn,
      gstRate: Number(gstRate),
      categoryId,
      featured,
      isNew,
      published,
      images: images.filter((image) => image.url),
      variants,
    });
    setPending(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Product saved");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          <Label className="mb-1">Name</Label>
          <Input
            value={name}
            className="h-10"
            onChange={(event) => {
              setName(event.target.value);
              if (!initial) setSlug(slugify(event.target.value));
            }}
            required
          />
        </label>
        <label className="text-sm">
          <Label className="mb-1">Slug</Label>
          <Input value={slug} className="h-10" onChange={(event) => setSlug(event.target.value)} required />
        </label>
        <label className="text-sm md:col-span-2">
          <Label className="mb-1">Description</Label>
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} required />
        </label>
        <label className="text-sm md:col-span-2">
          <Label className="mb-1">Details and care</Label>
          <Textarea value={details} onChange={(event) => setDetails(event.target.value)} />
        </label>
        <label className="text-sm">
          <Label className="mb-1">Category</Label>
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="h-10 w-full border bg-card px-2 text-sm"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <Label className="mb-1">HSN</Label>
          <Input value={hsn} className="h-10" onChange={(event) => setHsn(event.target.value)} required />
        </label>
        <label className="text-sm">
          <Label className="mb-1">GST rate %</Label>
          <Input
            type="number"
            min={0}
            max={28}
            value={gstRate}
            className="h-10"
            onChange={(event) => setGstRate(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
          Featured
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isNew} onChange={(event) => setIsNew(event.target.checked)} />
          What&apos;s new
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} />
          Published
        </label>
      </div>
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Images</h2>
        {images.map((image, index) => (
          <div key={index} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
            <Input
              placeholder="https://"
              value={image.url}
              className="h-10"
              onChange={(event) =>
                setImages((current) =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, url: event.target.value } : item,
                  ),
                )
              }
            />
            <Input
              placeholder="Alt text"
              value={image.alt}
              className="h-10"
              onChange={(event) =>
                setImages((current) =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, alt: event.target.value } : item,
                  ),
                )
              }
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}
            >
              Remove
            </Button>
          </div>
        ))}
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setImages((current) => [...current, { url: "", alt: name }])}
          >
            Add image URL
          </Button>
          <label className="inline-flex h-8 cursor-pointer items-center border px-3 text-sm">
            Upload to Cloudinary
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onUpload(file);
              }}
            />
          </label>
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Variants</h2>
        {variants.map((variant, index) => (
          <div key={variant.id ?? index} className="grid gap-2 border p-3 md:grid-cols-4">
            <Input placeholder="Size" value={variant.size} className="h-10" onChange={(event) => updateVariant(index, { size: event.target.value })} />
            <Input placeholder="Colour" value={variant.color} className="h-10" onChange={(event) => updateVariant(index, { color: event.target.value })} />
            <Input placeholder="#1c1915" value={variant.colorHex} className="h-10" onChange={(event) => updateVariant(index, { colorHex: event.target.value })} />
            <Input placeholder="SKU" value={variant.sku} className="h-10" onChange={(event) => updateVariant(index, { sku: event.target.value })} />
            <Input type="number" placeholder="Price ₹" value={variant.priceRupees} className="h-10" onChange={(event) => updateVariant(index, { priceRupees: Number(event.target.value) })} />
            <Input
              type="number"
              placeholder="Compare-at ₹"
              value={variant.compareAtRupees ?? ""}
              className="h-10"
              onChange={(event) =>
                updateVariant(index, {
                  compareAtRupees: event.target.value ? Number(event.target.value) : null,
                })
              }
            />
            <Input type="number" placeholder="Stock" value={variant.stock} className="h-10" onChange={(event) => updateVariant(index, { stock: Number(event.target.value) })} />
            <Button
              type="button"
              variant="outline"
              disabled={variants.length === 1}
              onClick={() => setVariants((current) => current.filter((_, itemIndex) => itemIndex !== index))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setVariants((current) => [
              ...current,
              {
                size: "M",
                color: "Ink",
                colorHex: "#1c1915",
                sku: "",
                priceRupees: variants[0]?.priceRupees ?? 1999,
                compareAtRupees: null,
                stock: 0,
              },
            ])
          }
        >
          Add variant
        </Button>
      </section>
      <Button className="h-11 px-6" disabled={pending} type="submit">
        {pending ? "Saving…" : "Save product"}
      </Button>
    </form>
  );
}
