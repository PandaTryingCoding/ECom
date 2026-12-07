"use client";

import Image from "next/image";
import { ZoomIn } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type GalleryImage = { url: string; alt: string };

export function ProductGallery({ images, off }: { images: GalleryImage[]; off: number }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);

  if (!images.length) return <div className="aspect-[3/4] rounded-lg bg-muted" />;

  const badge = off ? (
    <span className="absolute top-3 left-3 z-10 rounded-sm bg-sale px-2 py-1 text-xs font-semibold text-white">
      {off}% OFF
    </span>
  ) : null;

  return (
    <>
      <div className="relative -mx-4 lg:hidden">
        {badge}
        <div
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(event) => {
            const el = event.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {images.map((image, i) => (
            <div key={image.url} className="relative aspect-[3/4] w-full shrink-0 snap-start bg-muted">
              <Image
                src={image.url}
                alt={image.alt}
                fill
                priority={i === 0}
                className="object-cover"
                sizes="100vw"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label="Zoom image"
          onClick={() => setZoom(index)}
          className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-white/85"
        >
          <ZoomIn className="size-4" />
        </button>
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
          {images.map((image, i) => (
            <span
              key={image.url}
              className={cn("size-1.5 rounded-full", i === index ? "bg-white" : "bg-white/50")}
            />
          ))}
        </div>
      </div>

      <div className="relative hidden grid-cols-2 gap-2 lg:grid">
        {badge}
        {images.map((image, i) => (
          <button
            key={image.url}
            type="button"
            onClick={() => setZoom(i)}
            className={cn(
              "relative aspect-[3/4] cursor-zoom-in overflow-hidden rounded-md bg-muted",
              images.length % 2 === 1 && i === 0 ? "col-span-2 aspect-[4/5]" : "",
            )}
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              priority={i < 2}
              className="object-cover transition duration-500 hover:scale-105"
              sizes="(min-width: 1024px) 30vw, 100vw"
            />
          </button>
        ))}
      </div>

      <Dialog open={zoom !== null} onOpenChange={(open) => !open && setZoom(null)}>
        <DialogContent className="max-w-[min(92vw,720px)] p-2 sm:max-w-[720px]">
          <DialogTitle className="sr-only">Product image</DialogTitle>
          {zoom !== null ? (
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={images[zoom].url}
                alt={images[zoom].alt}
                fill
                className="rounded-lg object-cover"
                sizes="720px"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
