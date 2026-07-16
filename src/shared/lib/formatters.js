const numberFormatter = new Intl.NumberFormat("vi-VN");

export function formatNumber(value, fallback = "0") {
  const number = Number(value);
  return Number.isFinite(number) ? numberFormatter.format(number) : fallback;
}

export function formatVnd(value, { suffix = "đ", separator = "", fallback = "0" } = {}) {
  return `${formatNumber(value, fallback)}${separator}${suffix}`;
}

export function formatPrice(
  value,
  { unavailableLabel = "Liên hệ", suffix = "đ", separator = " " } = {},
) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return unavailableLabel;
  return formatVnd(number, { suffix, separator });
}

export function formatDate(value, options = {}, fallback = "-") {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("vi-VN", options).format(date);
}

export function formatDateTime(value, options = {}, fallback = "-") {
  return formatDate(value, { dateStyle: "short", timeStyle: "medium", ...options }, fallback);
}
