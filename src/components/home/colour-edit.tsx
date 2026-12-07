import Image from "next/image";
import Link from "next/link";
import type { colourEdit as ColourEditData } from "@/content/home";

export function ColourEdit({ edit }: { edit: typeof ColourEditData }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
      <div className="grid overflow-hidden rounded-2xl bg-primary text-primary-foreground md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[440px]">
          <Image src={edit.image} alt="" fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-14">
          <p className="text-xs font-medium tracking-[0.2em] uppercase opacity-80">{edit.eyebrow}</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">{edit.title}</h2>
          <p className="mt-4 max-w-md text-sm leading-7 opacity-85">{edit.blurb}</p>
          <Link
            href={edit.href}
            className="mt-8 inline-flex w-fit rounded-md bg-white px-6 py-3 text-xs font-semibold tracking-[0.14em] text-primary uppercase"
          >
            {edit.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
