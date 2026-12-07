export function Policy({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-4xl">{title}</h1>
      <div className="mt-8 space-y-4 text-sm leading-7 text-muted-foreground">{children}</div>
    </article>
  );
}
