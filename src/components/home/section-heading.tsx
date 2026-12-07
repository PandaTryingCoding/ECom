import Link from "next/link";

export function SectionHeading({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle?: string;
  href?: string;
}) {
  return (
    <div className="mb-6 text-center">
      <h2 className="text-xl font-medium tracking-[0.14em] uppercase sm:text-2xl">{title}</h2>
      {subtitle ? <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p> : null}
      {href ? (
        <Link
          href={href}
          className="mt-2 inline-block text-xs font-medium tracking-[0.14em] text-primary uppercase underline underline-offset-4"
        >
          View all
        </Link>
      ) : null}
    </div>
  );
}
