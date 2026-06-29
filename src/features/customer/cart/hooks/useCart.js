import { useEffect, useMemo, useState } from "react";

import { getCartTotals } from "../utils/cartUtils";

export const CART_STORAGE_KEY = "roborock_customer_cart";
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

export function useCart(initialItems = EMPTY_CART_ITEMS) {
  const [items, setItems] = useState(() => readStoredCart(initialItems));

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(nextItem) {
    if (!nextItem?.id) return;

    setItems((currentItems) => {
      const quantityToAdd = Math.max(1, Number(nextItem.qty) || 1);
      const existingItem = currentItems.find((item) => item.id === nextItem.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === nextItem.id ? { ...item, qty: item.qty + quantityToAdd } : item
        );
      }

      return [
        ...currentItems,
        {
          ...nextItem,
          qty: quantityToAdd,
          active: nextItem.active ?? true,
        },
      ];
    });
  }

  function increaseQuantity(id) {
    setItems((currentItems) =>
      currentItems.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item))
    );
  }

  function decreaseQuantity(id) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id ? { ...item, qty: Math.max(1, item.qty - 1) } : item
      )
    );
  }

  function removeItem(id) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  }

  function clearCart() {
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
