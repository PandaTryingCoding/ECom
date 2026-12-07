"use client";

import Link from "next/link";
import { ChevronDown, Menu, User, X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navGroups, navHighlights, utilityLinks } from "@/content/home";

export type NavCategory = { name: string; slug: string };

export function NavDrawer({
  categories,
  signedIn,
  isAdmin,
}: {
  categories: NavCategory[];
  signedIn: boolean;
  isAdmin: boolean;
}) {
  const groups = [
    {
      title: "Shop by category",
      links: categories.map((category) => ({
        label: category.name,
        href: `/products?category=${category.slug}`,
      })),
    },
    ...navGroups,
  ];

  return (
    <Sheet>
      <SheetTrigger
        aria-label="Open menu"
        className="grid size-9 place-items-center lg:hidden"
        render={<button type="button" />}
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="w-[86%] gap-0 p-0 sm:max-w-sm">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex items-center justify-between border-b px-5 py-4">
          <SheetClose
            render={
              <Link
                href={signedIn ? "/account" : "/sign-in"}
                className="flex items-center gap-3 text-sm font-medium tracking-[0.14em] uppercase"
              />
            }
          >
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
              <User className="size-4" />
            </span>
            {signedIn ? "My account" : "Log in"}
          </SheetClose>
          <SheetClose aria-label="Close menu" render={<button type="button" />}>
            <X className="size-5" />
          </SheetClose>
        </div>
        <nav className="flex-1 overflow-y-auto px-5 pb-8">
          {navHighlights.map((link) => (
            <SheetClose
              key={link.href}
              render={
                <Link
                  href={link.href}
                  className="block border-b py-4 text-sm font-medium tracking-[0.12em] uppercase"
                />
              }
            >
              {link.label}
            </SheetClose>
          ))}
          {groups.map((group) => (
            <details key={group.title} className="group border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm font-medium tracking-[0.12em] uppercase">
                {group.title}
                <ChevronDown className="size-4 transition group-open:rotate-180" />
              </summary>
              <div className="flex flex-col gap-3 pb-4 pl-1">
                {group.links.map((link) => (
                  <SheetClose
                    key={link.href + link.label}
                    render={<Link href={link.href} className="text-sm text-muted-foreground" />}
                  >
                    {link.label}
                  </SheetClose>
                ))}
              </div>
            </details>
          ))}
          {isAdmin ? (
            <SheetClose
              render={
                <Link
                  href="/admin"
                  className="block border-b py-4 text-sm font-medium tracking-[0.12em] text-primary uppercase"
                />
              }
            >
              Admin
            </SheetClose>
          ) : null}
          <div className="mt-4 flex flex-col">
            {utilityLinks.map((link) => (
              <SheetClose
                key={link.href}
                render={<Link href={link.href} className="py-2.5 text-sm" />}
              >
                {link.label}
              </SheetClose>
            ))}
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
