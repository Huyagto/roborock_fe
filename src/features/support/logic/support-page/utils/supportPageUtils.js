import { formatDate as formatSharedDate } from "../../../../../shared/lib/formatters.js";

export const SUPPORT_PAGE_SIZE = 10;

export function formatSupportDate(value, includeTime = false) {
  return formatSharedDate(
    value,
    includeTime
      ? { dateStyle: "short", timeStyle: "short" }
      : { dateStyle: "short" },
    "—",
  );
}

export function getSupportPageRange(page, total, pageSize = SUPPORT_PAGE_SIZE) {
  if (!total) return { start: 0, end: 0 };

  return {
    start: (page - 1) * pageSize + 1,
    end: Math.min(page * pageSize, total),
  };
}
