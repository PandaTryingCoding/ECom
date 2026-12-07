import { productsBySlugs } from "@/lib/catalog";

export async function GET(request: Request) {
  const slugs = (new URL(request.url).searchParams.get("slugs") ?? "")
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean)
    .slice(0, 24);
  const products = await productsBySlugs(slugs);
  return Response.json({ products });
}
