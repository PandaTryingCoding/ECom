import { AccountCart, GuestCart } from "@/components/store/cart-view";
import { getSession } from "@/lib/auth";
import { getCartLines } from "@/lib/cart";

export default async function CartPage() {
  const session = await getSession();
  if (!session) return <GuestCart />;
  const lines = await getCartLines(session.user.id);
  return <AccountCart lines={lines} />;
}
