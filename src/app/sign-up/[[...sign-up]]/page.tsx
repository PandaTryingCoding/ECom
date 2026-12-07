import Link from "next/link";
import { clerkConfigured } from "@/lib/auth";

export default async function SignUpPage() {
  if (!clerkConfigured()) {
    return (
      <main className="mx-auto flex max-w-lg flex-1 flex-col justify-center px-4 py-16">
        <h1 className="font-serif text-4xl">Create an account</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Sign-up opens once Clerk keys are in the environment. Until then, use the seeded customer
          or owner on the sign-in page.
        </p>
        <Link href="/sign-in" className="mt-6 text-sm underline">
          Back to sign in
        </Link>
      </main>
    );
  }

  const { ClerkSignUp } = await import("@/components/store/clerk-sign-up");
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <ClerkSignUp />
    </main>
  );
}
