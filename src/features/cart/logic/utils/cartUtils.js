import { formatPrice } from "@/shared/lib/formatters";

export const VAT_RATE = 0.1;

export function formatCartPrice(value) {
  return formatPrice(value, { unavailableLabel: "0 ₫", suffix: "₫" });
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
