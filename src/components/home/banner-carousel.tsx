"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "cn";
import type { Banner } from "@/content/home";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (next: number) => {
      const el = track.current;
      if (!el) return;
      const target = (next + banners.length) % banners.length;
      el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
    },
    [banners.length],
  );

  useEffect(() => {
    if (paused || banners.length < 2) return;
    const timer = window.setInterval(() => goTo(index + 1), 5000);
    return () => window.clearInterval(timer);
  }, [banners.length, goTo, index, paused]);

  return (
    <section
      className="group relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        onScroll={(event) => {
          const el = event.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {banners.map((banner, i) => (
          <Link
            key={banner.title}
            href={banner.href}
            className="relative aspect-[4/5] w-full shrink-0 snap-start sm:aspect-[16/7]"
            aria-label={`${banner.title}. ${banner.cta}`}
          >
            <Image
              src={banner.mobileImage}
              alt=""
              fill
              priority={i === 0}
              className="object-cover sm:hidden"
              sizes="100vw"
            />
            <Image
              src={banner.image}
              alt=""
              fill
              priority={i === 0}
              className="hidden object-cover sm:block"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent sm:bg-gradient-to-r sm:from-black/55 sm:via-black/15" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:inset-y-0 sm:flex sm:max-w-xl sm:flex-col sm:justify-center sm:p-14">
              <p className="text-xs font-medium tracking-[0.2em] uppercase">{banner.eyebrow}</p>
              <h2 className="mt-2 text-4xl font-semibold sm:text-6xl">{banner.title}</h2>
              <p className="mt-3 max-w-sm text-sm text-white/85">{banner.subtitle}</p>
              <span className="mt-5 inline-flex w-fit rounded-md bg-white px-6 py-3 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                {banner.cta}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {banners.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => goTo(index - 1)}
            className="absolute top-1/2 left-4 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 opacity-0 transition group-hover:opacity-100 sm:grid"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => goTo(index + 1)}
            className="absolute top-1/2 right-4 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 opacity-0 transition group-hover:opacity-100 sm:grid"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {banners.map((banner, i) => (
              <button
                key={banner.title}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-white" : "w-1.5 bg-white/60",
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
