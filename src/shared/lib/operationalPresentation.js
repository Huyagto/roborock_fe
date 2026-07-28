import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";
import { formatDate } from "@/shared/lib/formatters";
import { translateOperationalNotificationText } from "@/shared/lib/operationalNotificationLabels";
import {
  getCustomerLabel,
  money,
  moneyInput,
  parseShippingAddress,
} from "@/shared/lib/commercePresentation";

export {
  getCustomerLabel,
  money,
  moneyInput,
  parseShippingAddress,
};
export const formatCountBadge = (value) => { const count = Number(value || 0); return count ? (count > 99 ? "99+" : String(count)) : ""; };
export const getCustomerContact = (customer) => [customer?.phone, customer?.email].filter(Boolean).join(" • ") || "Chưa có thông tin liên hệ";
export const getNotificationTitle = (item) =>
  translateOperationalNotificationText(normalizeWorkbenchData(item?.title || item?.subject || item?.message || "Thông báo nội bộ"));
export const getNotificationBody = (item) =>
  translateOperationalNotificationText(normalizeWorkbenchData(item?.body || item?.content || item?.description || item?.message || ""));
export const dateTime = (value) => formatDate(value, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
