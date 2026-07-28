import { formatNumber } from "@/shared/lib/formatters";

export const money = (value) => formatNumber(value);

export const moneyInput = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits ? money(digits) : "";
};

export const getCustomerLabel = (customer) =>
  customer?.fullName ||
  customer?.name ||
  customer?.email ||
  customer?.phone ||
  "Khách lẻ";

export function parseShippingAddress(value) {
  const parts = String(value || "")
    .split("|")
    .map((part) => part.trim());
  const [name = "", phone = ""] = parts;
  const hasEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parts[2] || "");

  return {
    name,
    phone,
    email: hasEmail ? parts[2] : "",
    address: parts
      .slice(hasEmail ? 3 : 2)
      .join(" | "),
  };
}
