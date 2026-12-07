export const CART_STORAGE_KEY = "janaya-cart";

export type GuestCartItem = {
  variantId: string;
  quantity: number;
};

export function readGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const variantId = "variantId" in item ? String(item.variantId) : "";
      const quantity = "quantity" in item ? Number(item.quantity) : 0;
      if (!variantId || !Number.isInteger(quantity) || quantity < 1) return [];
      return [{ variantId, quantity }];
    });
  } catch {
    return [];
  }
}

export function writeGuestCart(items: GuestCartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("janaya-cart"));
}

export function clearGuestCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
  window.dispatchEvent(new Event("janaya-cart"));
}
