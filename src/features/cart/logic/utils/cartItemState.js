export function mapBackendCart(cart) {
  return (Array.isArray(cart?.items) ? cart.items : []).map((item) => {
    const product = item.product || {};
    const thumbnail = product.thumbnail;
    return {
      id: String(product.id || item.productId),
      image: typeof thumbnail === "string" ? thumbnail : thumbnail?.url || "",
      name: product.name || "Sản phẩm Roborock",
      sku: product.sku || "ROBOROCK",
      price: Number(product.priceOnline || 0),
      qty: Number(item.quantity || 1),
      active: product.status === "ACTIVE",
    };
  });
}

export function addGuestCartItem(items, nextItem, quantity) {
  const existingItem = items.find(
    (item) => String(item.id) === String(nextItem.id),
  );

  if (existingItem) {
    return items.map((item) => (
      String(item.id) === String(nextItem.id)
        ? { ...item, qty: item.qty + quantity }
        : item
    ));
  }

  return [
    ...items,
    {
      ...nextItem,
      id: String(nextItem.id),
      qty: quantity,
      active: nextItem.active ?? true,
    },
  ];
}

export function normalizeCartQuantity(quantity) {
  return Math.min(99, Math.max(1, Math.trunc(Number(quantity) || 1)));
}

export function replaceCartItemQuantity(items, id, quantity) {
  const key = String(id);
  return items.map((item) => (
    String(item.id) === key ? { ...item, qty: quantity } : item
  ));
}
