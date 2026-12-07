import { prisma } from "@/lib/prisma";

export async function getSettings() {
  const existing = await prisma.storeSettings.findUnique({
    where: { id: "default" },
  });
  if (existing) return existing;
  return prisma.storeSettings.create({ data: { id: "default" } });
}
