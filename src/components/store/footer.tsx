import Link from "next/link";
import { Clock, Mail, Phone } from "lucide-react";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { support } from "@/content/home";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All clothing", href: "/products" },
      { label: "New arrivals", href: "/products?sort=newest" },
      { label: "Featured", href: "/products?sort=featured" },
      { label: "Plus sizes", href: "/products?size=3XL" },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "Track your order", href: "/account/orders" },
      { label: "Shipping", href: "/shipping" },
      { label: "Returns and exchanges", href: "/returns" },
      { label: "Size guide", href: "/size-guide" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "My account", href: "/account" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

const socials = ["Instagram", "Facebook", "YouTube", "Pinterest"];
const payments = ["UPI", "Visa", "Mastercard", "RuPay", "Net banking", "Cash on delivery"];

export function Footer({ shopName, supportEmail }: { shopName: string; supportEmail: string }) {
  return (
    <footer className="mt-16 bg-secondary/60">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(3,1fr)_1.4fr]">
          <div>
            <p className="font-display text-3xl font-semibold text-primary">{shopName}</p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Kurtis, suit sets and lehengas for women, made in small batches in Mumbai and shipped across India.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map((social) => (
                <span
                  key={social}
                  className="rounded-full border border-primary/20 bg-background px-3 py-1 text-xs text-primary"
                >
                  {social}
                </span>
              ))}
            </div>
          </div>
          {columns.map((column) => (
            <details key={column.title} className="group border-b border-primary/10 pb-3 lg:border-0" open>
              <summary className="cursor-pointer list-none text-xs font-semibold tracking-[0.16em] text-primary uppercase lg:pointer-events-none">
                {column.title}
              </summary>
              <div className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <Link key={link.href} href={link.href} className="block text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                ))}
              </div>
            </details>
          ))}
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              Subscribe for special offers
            </p>
            <NewsletterForm />
            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Clock className="size-4 text-primary" /> {support.hours}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="size-4 text-primary" /> {support.phone}
              </p>
              <a className="flex items-center gap-2 hover:text-primary" href={`mailto:${supportEmail}`}>
                <Mail className="size-4 text-primary" /> {supportEmail}
              </a>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-primary/10 pt-6 text-xs text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {payments.map((payment) => (
              <span key={payment} className="rounded border bg-background px-2 py-1">
                {payment}
              </span>
            ))}
          </div>
          <p>
            &copy; {new Date().getFullYear()} {shopName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
