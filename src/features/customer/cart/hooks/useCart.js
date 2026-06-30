import { useEffect, useMemo, useState } from "react";

import { getCartTotals } from "../utils/cartUtils";

export const CART_STORAGE_KEY = "roborock_customer_cart";
export const CART_ITEM_ADDED_EVENT = "roborock:cart-item-added";
export const CART_CHANGED_EVENT = "roborock:cart-changed";
const EMPTY_CART_ITEMS = [];

function readStoredCart(initialItems) {
  if (typeof window === "undefined") return initialItems;

  try {
    const rawValue = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!rawValue) return initialItems;

    const parsedValue = JSON.parse(rawValue);
    return Array.isArray(parsedValue) ? parsedValue : initialItems;
  } catch {
    return initialItems;
  }
}

function writeStoredCart(items) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

function notifyCartChanged(items) {
  if (typeof window === "undefined") return;

  writeStoredCart(items);
  window.dispatchEvent(
    new CustomEvent(CART_CHANGED_EVENT, {
      detail: { items },
    })
  );
}

export function useCart(initialItems = EMPTY_CART_ITEMS) {
  const [items, setItems] = useState(() => readStoredCart(initialItems));

  useEffect(() => {
    writeStoredCart(items);
  }, [items]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    function syncCart(event) {
      const nextItems = event.detail?.items;
      setItems(Array.isArray(nextItems) ? nextItems : readStoredCart(initialItems));
    }

    function syncStoredCart(event) {
      if (event.key === CART_STORAGE_KEY) {
        setItems(readStoredCart(initialItems));
      }
    }

    window.addEventListener(CART_CHANGED_EVENT, syncCart);
    window.addEventListener("storage", syncStoredCart);
    return () => {
      window.removeEventListener(CART_CHANGED_EVENT, syncCart);
      window.removeEventListener("storage", syncStoredCart);
    };
  }, [initialItems]);

  function addItem(nextItem) {
    if (!nextItem?.id) return;

    const quantityToAdd = Math.max(1, Number(nextItem.qty) || 1);
    const existingItem = items.find((item) => item.id === nextItem.id);
    const nextItems = existingItem
      ? items.map((item) =>
          item.id === nextItem.id ? { ...item, qty: item.qty + quantityToAdd } : item
        )
      : [
          ...items,
          {
            ...nextItem,
            qty: quantityToAdd,
            active: nextItem.active ?? true,
          },
        ];

    setItems(nextItems);
    notifyCartChanged(nextItems);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(CART_ITEM_ADDED_EVENT, {
          detail: {
            id: nextItem.id,
            name: nextItem.name || "Sản phẩm",
            image: nextItem.image || "",
            qty: quantityToAdd,
          },
        })
      );
    }
  }

  function increaseQuantity(id) {
    const nextItems = items.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item));
    setItems(nextItems);
    notifyCartChanged(nextItems);
  }

  function decreaseQuantity(id) {
    const nextItems = items.map((item) =>
      item.id === id ? { ...item, qty: Math.max(1, item.qty - 1) } : item
    );
    setItems(nextItems);
    notifyCartChanged(nextItems);
  }

  function removeItem(id) {
    const nextItems = items.filter((item) => item.id !== id);
    setItems(nextItems);
    notifyCartChanged(nextItems);
  }

  function clearCart() {
    notifyCartChanged([]);
    setItems([]);
  }

  const totals = useMemo(() => getCartTotals(items), [items]);

  return {
    items,
    itemCount: items.length,
    totals,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  };
}
