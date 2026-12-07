"use client";

import { toast } from "sonner";

export function NewsletterForm() {
  return (
    <form
      className="mt-4 flex overflow-hidden rounded-md border bg-background"
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.reset();
        toast.success("Thanks for subscribing. Offers will reach your inbox soon.");
      }}
    >
      <input
        type="email"
        required
        placeholder="Email address"
        aria-label="Email address"
        className="h-11 min-w-0 flex-1 px-3 text-sm outline-none"
      />
      <button type="submit" className="bg-primary px-4 text-sm font-medium text-primary-foreground">
        Subscribe
      </button>
    </form>
  );
}
