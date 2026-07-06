function formatRevenuePeriodLabel(key, period) {
  if (period === "day") {
    const [year, month, day] = String(key).split("-");
    return `${day}/${month}/${year}`;
  }

  if (period === "month") {
    const [year, month] = String(key).split("-");
    return `Tháng ${month}/${year}`;
  }

  return `Năm ${key}`;
}

export function buildRevenuePeriodRows(orders, period) {
  const grouped = new Map();

  orders.forEach((order) => {
    const rawDate = order?.createdAt || order?.updatedAt;
    if (!rawDate) return;

    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const key = period === "day" ? `${year}-${month}-${day}` : period === "month" ? `${year}-${month}` : String(year);
    const current = grouped.get(key) || {
      id: `${period}-${key}`,
      periodKey: key,
      periodLabel: formatRevenuePeriodLabel(key, period),
      totalRevenue: 0,
      posRevenue: 0,
      onlineRevenue: 0,
      totalOrders: 0,
      posOrders: 0,
      onlineOrders: 0,
    };

    const amount = Number(order.totalAmount || 0);
    const channel = order.__channel === "ONLINE" ? "ONLINE" : "POS";

    current.totalRevenue += amount;
    current.totalOrders += 1;

    if (channel === "ONLINE") {
      current.onlineRevenue += amount;
      current.onlineOrders += 1;
    } else {
      current.posRevenue += amount;
      current.posOrders += 1;
    }

    grouped.set(key, current);
  });

  return [...grouped.values()].sort((left, right) => right.periodKey.localeCompare(left.periodKey));
}

export function getPagedRows(rows, page, pageSize) {
  const start = (page - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}
