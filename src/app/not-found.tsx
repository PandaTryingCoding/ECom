import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24">
      <h1 className="font-serif text-4xl">That page is not on the rail</h1>
      <Link href="/products" className="mt-6 inline-block text-sm underline">
        Back to the shop
      </Link>
    </main>
  );
}
