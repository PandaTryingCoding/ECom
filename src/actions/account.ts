"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { isIndianState } from "@/lib/india";
import { prisma } from "@/lib/prisma";

const addressSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/),
  line1: z.string().trim().min(4),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2),
  state: z.string().trim().refine(isIndianState),
  pincode: z.string().trim().regex(/^\d{6}$/),
});

export async function updateProfile(formData: FormData) {
  const session = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/\s+/g, "");
  if (name.length < 2) redirect("/account?error=name");
  if (phone && !/^[6-9]\d{9}$/.test(phone)) redirect("/account?error=phone");
  await prisma.user.update({
    where: { id: session.user.id },
    data: { name, phone: phone || null },
  });
  revalidatePath("/account");
  redirect("/account?saved=profile");
}

export async function addAddress(formData: FormData) {
  const session = await requireUser();
  const parsed = addressSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    line1: formData.get("line1"),
    line2: String(formData.get("line2") ?? ""),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
  });
  if (!parsed.success) redirect("/account?error=address");
  const makeDefault = formData.get("isDefault") === "on";
  if (makeDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false },
    });
  }
  await prisma.address.create({
    data: {
      userId: session.user.id,
      ...parsed.data,
      line2: parsed.data.line2 || null,
      isDefault: makeDefault,
    },
  });
  revalidatePath("/account");
  revalidatePath("/checkout");
  redirect("/account?saved=address");
}

export async function deleteAddress(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");
  await prisma.address.deleteMany({ where: { id, userId: session.user.id } });
  revalidatePath("/account");
  redirect("/account");
}

export async function setDefaultAddress(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");
  await prisma.address.updateMany({
    where: { userId: session.user.id },
    data: { isDefault: false },
  });
  await prisma.address.updateMany({
    where: { id, userId: session.user.id },
    data: { isDefault: true },
  });
  revalidatePath("/account");
  redirect("/account");
}
