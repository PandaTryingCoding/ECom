import { ChevronDown } from "lucide-react";

export function SeoFaq({
  intro,
  faqs,
}: {
  intro: { title: string; body: string[] };
  faqs: { q: string; a: string }[];
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 pt-16 lg:px-6">
      <h2 className="text-lg font-medium">{intro.title}</h2>
      <details className="group mt-2 text-sm leading-7 text-muted-foreground">
        <summary className="cursor-pointer list-none">
          <p className="line-clamp-2 group-open:line-clamp-none">{intro.body[0]}</p>
          <span className="text-primary underline underline-offset-4 group-open:hidden">Read more</span>
        </summary>
        {intro.body.slice(1).map((paragraph) => (
          <p key={paragraph} className="mt-3">
            {paragraph}
          </p>
        ))}
      </details>

      <h2 className="mt-10 text-lg font-medium">Frequently asked questions</h2>
      <div className="mt-3 divide-y border-y">
        {faqs.map((faq) => (
          <details key={faq.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium">
              {faq.q}
              <ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" />
            </summary>
            <p className="pb-4 text-sm leading-6 text-muted-foreground">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
