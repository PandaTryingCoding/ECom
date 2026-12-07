import { auth, currentUser } from "@clerk/nextjs/server";
import type { UserRole } from "@prisma/client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export function clerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );
}

export async function getSession() {
  if (clerkConfigured()) {
    const { userId } = await auth();
    if (!userId) return null;
    const clerkUser = await currentUser();
    if (!clerkUser) return null;
    const email = clerkUser.primaryEmailAddress?.emailAddress;
    if (!email) return null;
    const role: UserRole =
      clerkUser.publicMetadata?.role === "admin" ? "admin" : "customer";
    const name = clerkUser.fullName;
    const phone = clerkUser.primaryPhoneNumber?.phoneNumber ?? undefined;

    try {
      const user = await prisma.user.upsert({
        where: { clerkId: userId },
        create: { clerkId: userId, email, name, phone, role },
        update: { email, name, role, ...(phone ? { phone } : {}) },
      });
      return { user, role: user.role };
    } catch {
      const byEmail = await prisma.user.findUnique({ where: { email } });
      if (!byEmail) throw new Error("Could not sync the signed-in user.");
      const user = await prisma.user.update({
        where: { id: byEmail.id },
        data: { clerkId: userId, name, role, ...(phone ? { phone } : {}) },
      });
      return { user, role: user.role };
    }
  }

  const jar = await cookies();
  const clerkId = jar.get("demo_session")?.value;
  if (!clerkId) return null;
  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return null;
  return { user, role: user.role };
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

export async function requireAdmin() {
  const session = await requireUser();
  if (session.role !== "admin") redirect("/");
  return session;
}
