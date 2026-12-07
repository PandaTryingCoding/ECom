import { demoSignIn } from "@/actions/demo-auth";
import { buttonVariants } from "@/components/ui/button";
import { clerkConfigured } from "@/lib/auth";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const params = await searchParams;
  const redirectUrl = params.redirect_url || "/";

  if (!clerkConfigured()) {
    return (
      <main className="mx-auto flex min-h-full max-w-lg flex-1 flex-col justify-center px-4 py-16">
        <p className="font-serif text-3xl tracking-[0.16em] uppercase">Janaya</p>
        <h1 className="mt-6 font-serif text-4xl">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Clerk keys are not set, so this demo uses the seeded customer and owner. Add Clerk keys in
          `.env` when you want real accounts.
        </p>
        <div className="mt-8 grid gap-3">
          <form action={demoSignIn}>
            <input type="hidden" name="clerkId" value="demo_customer" />
            <input type="hidden" name="redirectUrl" value={redirectUrl} />
            <button className={`${buttonVariants()} h-11 w-full`} type="submit">
              Continue as Priya Shah
            </button>
            <p className="mt-1 text-xs text-muted-foreground">priya@janaya.shop · customer</p>
          </form>
          <form action={demoSignIn}>
            <input type="hidden" name="clerkId" value="demo_admin" />
            <input type="hidden" name="redirectUrl" value={redirectUrl.startsWith("/admin") ? redirectUrl : "/admin"} />
            <button className={`${buttonVariants({ variant: "outline" })} h-11 w-full`} type="submit">
              Continue as the owner
            </button>
            <p className="mt-1 text-xs text-muted-foreground">owner@janaya.shop · admin</p>
          </form>
        </div>
      </main>
    );
  }

  const { ClerkSignIn } = await import("@/components/store/clerk-sign-in");
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <ClerkSignIn redirectUrl={redirectUrl} />
    </main>
  );
}
