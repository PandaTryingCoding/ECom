import { headers } from "next/headers";
import { Webhook } from "svix";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type ClerkEvent = {
  type: string;
  data: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    email_addresses?: { email_address: string }[];
    public_metadata?: { role?: string };
  };
};

export async function POST(request: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook secret missing", { status: 500 });

  const payload = await request.text();
  const headerList = await headers();
  const wh = new Webhook(secret);

  let event: ClerkEvent;
  try {
    event = wh.verify(payload, {
      "svix-id": headerList.get("svix-id") ?? "",
      "svix-timestamp": headerList.get("svix-timestamp") ?? "",
      "svix-signature": headerList.get("svix-signature") ?? "",
    }) as unknown as ClerkEvent;
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const email = event.data.email_addresses?.[0]?.email_address;
    if (!email) return new Response("Missing email", { status: 200 });
    const name = [event.data.first_name, event.data.last_name].filter(Boolean).join(" ");
    const role: UserRole = event.data.public_metadata?.role === "admin" ? "admin" : "customer";
    await prisma.user.upsert({
      where: { clerkId: event.data.id },
      create: { clerkId: event.data.id, email, name: name || null, role },
      update: { email, name: name || null, role },
    });
  }

  return new Response("ok", { status: 200 });
}
