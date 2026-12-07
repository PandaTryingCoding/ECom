"use server";

import { clerkConfigured } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

function safeRedirect(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "/";
}

export async function demoSignIn(formData: FormData) {
  if (clerkConfigured()) redirect("/sign-in");
  const clerkId = String(formData.get("clerkId") ?? "");
  if (clerkId !== "demo_customer" && clerkId !== "demo_admin") redirect("/sign-in");
  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");
  const jar = await cookies();
  jar.set("demo_session", clerkId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(safeRedirect(String(formData.get("redirectUrl") ?? "/")));
}

export async function demoSignOut() {
  const jar = await cookies();
  jar.delete("demo_session");
  redirect("/");
}
