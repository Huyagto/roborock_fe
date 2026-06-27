export const VAT_RATE = 0.1;

export function formatPrice(value) {
  return `${value.toLocaleString("vi-VN")} ₫`;
}

export function getCartTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * VAT_RATE);

  return {
    subtotal,
    tax,
    total: subtotal + tax,
  };
}
