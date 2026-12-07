import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="mx-auto grid min-h-full w-full max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[200px_1fr]">
      <AdminNav />
      <div>{children}</div>
    </div>
  );
}
