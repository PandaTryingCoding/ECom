import Link from "next/link";
import { CartSync } from "@/components/store/cart-sync";
import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { MobileBottomNav } from "@/components/store/mobile-bottom-nav";
import { clerkConfigured, getSession } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const loaded = await Promise.all([getSettings(), getSession()]).then(
    ([settings, session]) => ({ ok: true as const, settings, session }),
    () => ({ ok: false as const }),
  );

  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-lg px-4 py-24">
        <h1 className="font-serif text-4xl">Start the database to open the shop</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          In one terminal run <code>npm run db:up</code>. In another, run{" "}
          <code>npm run db:setup</code> and then <code>npm run dev</code>.
        </p>
      </main>
    );
  }

  const { settings, session } = loaded;

  if (settings.maintenanceMode && session?.role !== "admin") {
    return (
      <main className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="font-serif text-3xl tracking-[0.16em] uppercase">{settings.shopName}</p>
        <h1 className="mt-6 font-serif text-4xl">The shop is paused</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Orders are closed for a moment. Sign in if you run the shop.
        </p>
        <Link className="mt-6 inline-block text-sm underline" href="/sign-in">
          Sign in
        </Link>
      </main>
    );
  }

  const [cartCount, categories] = await Promise.all([
    session ? getCartCount(session.user.id) : 0,
    prisma.category.findMany({ orderBy: { sort: "asc" }, select: { name: true, slug: true } }),
  ]);

  return (
    <>
      <div className="sticky top-0 z-40">
        <Header
          shopName={settings.shopName}
          signedIn={Boolean(session)}
          role={session?.role ?? null}
          cartCount={cartCount}
          clerk={clerkConfigured()}
          categories={categories}
          announcement={
            settings.announcementEnabled && settings.announcement ? settings.announcement : null
          }
        />
      </div>
      <CartSync signedIn={Boolean(session)} />
      <div className="flex-1">{children}</div>
      <Footer shopName={settings.shopName} supportEmail={settings.supportEmail} />
      <MobileBottomNav />
    </>
  );
}
