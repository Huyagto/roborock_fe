import { useMemo, useState } from "react";

import { getCartTotals } from "../utils/cartUtils";

export function useCart(initialItems = []) {
  const [items, setItems] = useState(initialItems);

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

  const totals = useMemo(() => getCartTotals(items), [items]);

  return {
    items,
    itemCount: items.length,
    totals,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  };
}
