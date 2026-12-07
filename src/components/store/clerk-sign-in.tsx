"use client";

import { SignIn } from "@clerk/nextjs";

export function ClerkSignIn({ redirectUrl }: { redirectUrl: string }) {
  return <SignIn fallbackRedirectUrl={redirectUrl} signUpUrl="/sign-up" />;
}
