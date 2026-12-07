import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";
import type { Story } from "@/content/home";

export function StoryCards({ stories }: { stories: Story[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
      <SectionHeading title="Stories" subtitle="Style notes and care guides from the studio" />
      <div className="grid gap-6 sm:grid-cols-3">
        {stories.map((story) => (
          <Link key={story.title} href={story.href} className="group">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
              <Image
                src={story.image}
                alt=""
                fill
                className="object-cover transition duration-700 group-hover:scale-105"
                sizes="(min-width: 640px) 33vw, 100vw"
              />
            </div>
            <h3 className="mt-3 text-base font-medium group-hover:text-primary">{story.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{story.excerpt}</p>
            <span className="mt-2 inline-block text-xs font-medium tracking-[0.14em] text-primary uppercase">
              Read more
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
