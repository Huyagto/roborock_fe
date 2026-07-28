import { guestCartSchema } from "../api/cartSchemas";
import { readStorage, writeStorage } from "@/shared/validation/storage";

export const CART_STORAGE_KEY = "guest_cart";
export const CART_ITEM_ADDED_EVENT = "roborock:cart-item-added";
export const CART_CHANGED_EVENT = "roborock:cart-changed";

export function readGuestCart(initialItems = []) {
  if (typeof window === "undefined") return initialItems;
  return readStorage(
    window.localStorage,
    CART_STORAGE_KEY,
    guestCartSchema,
    initialItems,
  );
}

function writeGuestCart(items) {
  if (typeof window !== "undefined") {
    writeStorage(window.localStorage, CART_STORAGE_KEY, guestCartSchema, items);
  }
}

export function broadcastCart(items) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(CART_CHANGED_EVENT, { detail: { items } }),
  );
}

export function saveGuestCart(items) {
  writeGuestCart(items);
  broadcastCart(items);
}

export function notifyItemAdded(item, quantity) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(CART_ITEM_ADDED_EVENT, {
      detail: {
        id: item.id,
        name: item.name || "Sản phẩm",
        image: item.image || "",
        qty: quantity,
      },
    }),
  );
}
