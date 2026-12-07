"use client";

import { SignOutButton } from "@clerk/nextjs";

export function ClerkSignOut() {
  return (
    <SignOutButton>
      <button className="w-full px-2 py-1.5 text-left text-sm" type="button">
        Sign out
      </button>
    </SignOutButton>
  );
}
