import Link from "next/link";
import {
  addAddress,
  deleteAddress,
  setDefaultAddress,
  updateProfile,
} from "@/actions/account";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { INDIAN_STATES } from "@/lib/india";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const [addresses, orders] = await Promise.all([
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: { isDefault: "desc" },
    }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const notice =
    params.error === "phone"
      ? "Enter a 10-digit Indian mobile number."
      : params.error === "name"
        ? "Add the name you’d like on orders."
        : params.error === "address"
          ? "Check the address fields."
          : params.saved
            ? "Saved."
            : null;

  return (
    <div className="mx-auto max-w-3xl space-y-12 px-4 py-12">
      <div>
        <h1 className="font-serif text-4xl">Your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">{session.user.email}</p>
        {notice ? <p className="mt-3 text-sm">{notice}</p> : null}
      </div>

      <form action={updateProfile} className="grid gap-4 sm:grid-cols-2">
        <label>
          <Label className="mb-1">Name</Label>
          <Input name="name" defaultValue={session.user.name ?? ""} className="h-10" required />
        </label>
        <label>
          <Label className="mb-1">Mobile</Label>
          <Input name="phone" defaultValue={session.user.phone ?? ""} className="h-10" />
        </label>
        <button className={`${buttonVariants()} h-11 w-fit px-6`} type="submit">
          Save profile
        </button>
      </form>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">Orders</h2>
          <Link href="/account/orders" className="text-sm underline">
            View history
          </Link>
        </div>
        <ul className="mt-4 divide-y border-y">
          {orders.length ? (
            orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between py-3 text-sm">
                <Link href={`/account/orders/${order.id}`}>
                  {order.number}
                  <span className="block text-xs text-muted-foreground">
                    {formatDate(order.createdAt)} · {ORDER_STATUS_LABEL[order.status]}
                  </span>
                </Link>
                <span>{formatINR(order.total)}</span>
              </li>
            ))
          ) : (
            <li className="py-4 text-sm text-muted-foreground">No orders yet.</li>
          )}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Addresses</h2>
        {addresses.map((address) => (
          <div key={address.id} className="flex items-start justify-between gap-4 border p-4 text-sm">
            <p>
              {address.fullName}
              {address.isDefault ? " · Default" : ""}
              <span className="mt-1 block text-muted-foreground">
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state}{" "}
                {address.pincode}
              </span>
            </p>
            <div className="flex gap-3">
              {address.isDefault ? null : (
                <form action={setDefaultAddress}>
                  <input type="hidden" name="id" value={address.id} />
                  <button className="underline" type="submit">
                    Make default
                  </button>
                </form>
              )}
              <form action={deleteAddress}>
                <input type="hidden" name="id" value={address.id} />
                <button className="underline" type="submit">
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}
        <form action={addAddress} className="grid gap-3 border p-4 sm:grid-cols-2">
          <Input name="fullName" placeholder="Full name" className="h-10" required />
          <Input name="phone" placeholder="Mobile" className="h-10" required />
          <Input name="line1" placeholder="Address" className="h-10 sm:col-span-2" required />
          <Input name="line2" placeholder="Area" className="h-10 sm:col-span-2" />
          <Input name="city" placeholder="City" className="h-10" required />
          <select name="state" className="h-10 border bg-card px-2 text-sm" defaultValue="Maharashtra">
            {INDIAN_STATES.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </select>
          <Input name="pincode" placeholder="Pincode" className="h-10" required />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isDefault" />
            Default address
          </label>
          <button className={`${buttonVariants()} h-11 sm:col-span-2`} type="submit">
            Add address
          </button>
        </form>
      </section>
    </div>
  );
}
