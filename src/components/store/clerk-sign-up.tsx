"use client";

import { SignUp } from "@clerk/nextjs";

export function ClerkSignUp() {
  return <SignUp fallbackRedirectUrl="/" signInUrl="/sign-in" />;
}
