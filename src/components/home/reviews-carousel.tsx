import { Star } from "lucide-react";
import { SectionHeading } from "@/components/home/section-heading";
import type { Review } from "@/content/home";

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`${className} ${i < Math.round(rating) ? "fill-[#ee6f9c] text-[#ee6f9c]" : "text-border"}`}
        />
      ))}
    </span>
  );
}

export function ReviewsCarousel({
  reviews,
  title = "Customer love",
  className = "mx-auto max-w-7xl px-4 pt-14 lg:px-6",
}: {
  reviews: Review[];
  title?: string;
  className?: string;
}) {
  return (
    <section className={className}>
      <SectionHeading title={title} subtitle="Real words from people who wear us" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-0">
        {reviews.map((review) => (
          <figure
            key={review.name}
            className="flex w-[80%] shrink-0 snap-start flex-col rounded-xl border bg-card p-6 sm:w-[45%] lg:w-[calc(25%-12px)]"
          >
            <Stars rating={review.rating} />
            <blockquote className="mt-4 flex-1 text-sm leading-6">&ldquo;{review.quote}&rdquo;</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-semibold text-primary">
                {review.name[0]}
              </span>
              <span className="text-sm">
                <span className="block font-medium">{review.name}</span>
                <span className="text-xs text-muted-foreground">{review.city} · Verified buyer</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
