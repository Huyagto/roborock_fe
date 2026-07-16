import { normalizeWorkbenchData } from "@/features/workbench/lib/repairLegacyWorkbenchText";
import { formatDate, formatNumber } from "@/shared/lib/formatters";

export const money = (value) => formatNumber(value);
export const moneyInput = (value) => { const digits = String(value || "").replace(/\D/g, ""); return digits ? money(digits) : ""; };
export const formatCountBadge = (value) => { const count = Number(value || 0); return count ? (count > 99 ? "99+" : String(count)) : ""; };
export const getCustomerLabel = (customer) => customer?.fullName || customer?.name || customer?.email || customer?.phone || "Khách lẻ";
export const getCustomerContact = (customer) => [customer?.phone, customer?.email].filter(Boolean).join(" • ") || "Chưa có thông tin liên hệ";
export const getNotificationTitle = (item) => normalizeWorkbenchData(item?.title || item?.subject || item?.message || "Thông báo nội bộ");
export const getNotificationBody = (item) => normalizeWorkbenchData(item?.body || item?.content || item?.description || item?.message || "");
export const dateTime = (value) => formatDate(value, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function parseShippingAddress(value) {
  const parts = String(value || "").split("|").map((part) => part.trim());
  const [name = "", phone = ""] = parts;
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parts[2] || "");
  return { name, phone, email: hasEmail ? parts[2] : "", address: parts.slice(hasEmail ? 3 : 2).join(" | ") };
}
