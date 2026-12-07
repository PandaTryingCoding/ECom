import {
  NextResponse,
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest,
} from "next/server";

const clerkOn = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

function isPublic(pathname: string) {
  if (
    pathname === "/" ||
    pathname === "/cart" ||
    pathname === "/wishlist" ||
    pathname === "/api/products" ||
    pathname === "/shipping" ||
    pathname === "/returns" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/size-guide" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/apple-icon" ||
    pathname === "/api/cart/quote"
  ) {
    return true;
  }
  return (
    pathname.startsWith("/products") ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/api/webhooks")
  );
}

function demoProxy(request: NextRequest) {
  if (isPublic(request.nextUrl.pathname)) return NextResponse.next();
  if (request.cookies.get("demo_session")?.value) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/sign-in";
  url.searchParams.set("redirect_url", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(url);
}

let clerkHandler: NextMiddleware | null = null;

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!clerkOn) return demoProxy(request);
  if (!clerkHandler) {
    const { clerkMiddleware } = await import("@clerk/nextjs/server");
    clerkHandler = clerkMiddleware(async (auth, req) => {
      if (!isPublic(req.nextUrl.pathname)) await auth.protect();
    });
  }
  const handler = clerkHandler;
  if (!handler) return NextResponse.next();
  return (await handler(request, event)) ?? NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
