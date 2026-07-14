export const GROUP_BY_OPTIONS = [
  { value: "day", label: "Ngày" },
  { value: "month", label: "Tháng" },
  { value: "year", label: "Năm" },
];

export const RANGE_OPTIONS = [
  { value: "7d", label: "7 ngày gần nhất" },
  { value: "14d", label: "14 ngày gần nhất" },
  { value: "30d", label: "30 ngày gần nhất" },
  { value: "thisMonth", label: "Tháng này" },
  { value: "previousMonth", label: "Tháng trước" },
];

export const DEFAULT_GROUP_BY = "day";
export const DEFAULT_RANGE = "30d";
export const REVENUE_PAGE_SIZE = 12;

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function getRangeBounds(range, now = new Date()) {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (range === "thisMonth") {
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end };
  }

  if (range === "previousMonth") {
    return {
      start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      end: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999),
    };
  }

  const days = Number.parseInt(range, 10) || 30;
  const start = startOfDay(now);
  start.setDate(start.getDate() - (days - 1));
  return { start, end };
}

export function filterOrdersByRange(orders, range, now) {
  const { start, end } = getRangeBounds(range, now);
  return orders.filter((order) => {
    const createdAt = new Date(order.createdAt || order.completedAt || order.updatedAt || 0);
    return !Number.isNaN(createdAt.getTime()) && createdAt >= start && createdAt <= end;
  });
}

export function summarizeRevenue(rows) {
  return rows.reduce(
    (summary, row) => ({
      totalRevenue: summary.totalRevenue + Number(row.totalRevenue || 0),
      posRevenue: summary.posRevenue + Number(row.posRevenue || 0),
      onlineRevenue: summary.onlineRevenue + Number(row.onlineRevenue || 0),
      totalOrders: summary.totalOrders + Number(row.totalOrders || 0),
    }),
    { totalRevenue: 0, posRevenue: 0, onlineRevenue: 0, totalOrders: 0 },
  );
}

export function formatReportCurrency(value, money) {
  return `${money(Number(value || 0))} đ`;
}

export function formatCompactCurrency(value) {
  const amount = Number(value || 0);
  if (!amount) return "0";
  if (amount >= 1_000_000_000) return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(amount / 1_000_000_000)} tỷ`;
  if (amount >= 1_000_000) return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(amount / 1_000_000)} triệu`;
  if (amount >= 1_000) return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(amount / 1_000)} nghìn`;
  return new Intl.NumberFormat("vi-VN").format(amount);
}

export function exportRevenueCsv(rows, money, groupBy) {
  const header = ["Mốc thời gian", "POS", "Online", "Tổng doanh thu", "Tổng đơn"];
  const body = rows.map((row) => [
    row.periodLabel,
    money(row.posRevenue),
    money(row.onlineRevenue),
    money(row.totalRevenue),
    row.totalOrders,
  ]);
  const escapeCell = (value) => `"${String(value === null || value === undefined ? "" : value).replaceAll('"', '""')}"`;
  const csv = [header, ...body].map((row) => row.map(escapeCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `bao-cao-doanh-thu-${groupBy}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
