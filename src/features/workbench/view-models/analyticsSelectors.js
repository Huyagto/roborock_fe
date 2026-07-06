function resolveOrderChannel(order, fallbackChannel = "POS") {
  const rawChannel = String(
    order?.channel
    || order?.orderChannel
    || order?.salesChannel
    || order?.source
    || order?.type
    || "",
  ).toUpperCase();

  if (["ONLINE", "ECOM", "ECOMMERCE", "WEB"].includes(rawChannel)) return "ONLINE";
  if (["POS", "OFFLINE", "STORE"].includes(rawChannel)) return "POS";
  if (order?.trackingNumber || order?.shippingAddress || order?.shippingAddressLine) return "ONLINE";
  if (order?.shift || order?.shiftId || order?.staff || order?.staffId) return "POS";
  return fallbackChannel;
}

function buildRevenueOrderSignature(order) {
  return [
    String(order?.id || ""),
    String(order?.createdAt || order?.updatedAt || ""),
    String(order?.totalAmount || 0),
    String(order?.branch?.id || order?.branchId || ""),
  ].join("|");
}

function getNormalizedRevenueOrders({ posOrders, onlineOrders }) {
  const rows = new Map();

  [...(posOrders || []), ...(onlineOrders || [])].forEach((order, index) => {
    const fallbackChannel = index < (posOrders || []).length ? "POS" : "ONLINE";
    const channel = resolveOrderChannel(order, fallbackChannel);
    const signature = buildRevenueOrderSignature(order);
    const current = rows.get(signature);
    const candidate = { ...order, __channel: channel };

    if (!current) {
      rows.set(signature, candidate);
      return;
    }

    const currentFallbackPenalty = current.__channel === resolveOrderChannel(current, fallbackChannel) ? 0 : 1;
    const candidateFallbackPenalty = candidate.__channel === resolveOrderChannel(candidate, fallbackChannel) ? 0 : 1;

    if (candidateFallbackPenalty < currentFallbackPenalty) {
      rows.set(signature, candidate);
      return;
    }

    if (candidate.__channel === "POS" && current.__channel !== "POS") {
      rows.set(signature, candidate);
    }
  });

  return [...rows.values()];
}

export function getSupervisorOrderStatusRows({ canUseSupervisorViews, posOrders, onlineOrders }) {
  if (!canUseSupervisorViews) return [];

  const counters = {};
  [...posOrders, ...onlineOrders].forEach((item) => {
    const key = String(item.status || "UNKNOWN");
    counters[key] = (counters[key] || 0) + 1;
  });

  return Object.entries(counters).map(([status, count]) => ({
    id: status,
    status,
    count,
  }));
}

export function getSupervisorEmployeeSalesRows({ canUseSupervisorViews, posOrders }) {
  if (!canUseSupervisorViews) return [];

  const rows = {};
  posOrders.forEach((order) => {
    const staffId = String(order.staff?.id || "unknown");
    if (!rows[staffId]) {
      rows[staffId] = {
        id: staffId,
        staffName: order.staff?.fullName || "Chưa rõ",
        totalOrders: 0,
        totalRevenue: 0,
        paidOrders: 0,
        pendingOrders: 0,
      };
    }

    rows[staffId].totalOrders += 1;
    rows[staffId].totalRevenue += Number(order.totalAmount || 0);
    if (order.status === "PENDING_PAYMENT") {
      rows[staffId].pendingOrders += 1;
    }
    if (["PAID", "COMPLETED"].includes(order.status)) {
      rows[staffId].paidOrders += 1;
    }
  });

  return Object.values(rows).sort((left, right) => right.totalRevenue - left.totalRevenue);
}

export function getOperationsOrderStatusRows({ isExecutiveWorkbench, posOrders, onlineOrders }) {
  if (!isExecutiveWorkbench) return [];

  const counters = {};
  [...posOrders, ...onlineOrders].forEach((item) => {
    const key = String(item.status || "UNKNOWN");
    counters[key] = (counters[key] || 0) + 1;
  });

  return Object.entries(counters)
    .map(([status, count]) => ({ id: status, status, count }))
    .sort((left, right) => right.count - left.count);
}

export function getOperationsBranchRevenueRows({ isExecutiveWorkbench, branches, posOrders, onlineOrders }) {
  if (!isExecutiveWorkbench) return [];

  const rows = new Map();
  branches.forEach((branch) => {
    rows.set(String(branch.id), {
      id: String(branch.id),
      branchName: branch.name,
      posRevenue: 0,
      onlineRevenue: 0,
      totalRevenue: 0,
      posOrders: 0,
      onlineOrders: 0,
      totalOrders: 0,
      avgOrderValue: 0,
    });
  });

  const ensureRow = (branch) => {
    const key = String(branch?.id || "unknown");
    if (!rows.has(key)) {
      rows.set(key, {
        id: key,
        branchName: branch?.name || "Chưa gắn chi nhánh",
        posRevenue: 0,
        onlineRevenue: 0,
        totalRevenue: 0,
        posOrders: 0,
        onlineOrders: 0,
        totalOrders: 0,
        avgOrderValue: 0,
      });
    }
    return rows.get(key);
  };

  getNormalizedRevenueOrders({ posOrders, onlineOrders }).forEach((order) => {
    const row = ensureRow(order.branch);
    const amount = Number(order.totalAmount || 0);

    row.totalOrders += 1;
    row.totalRevenue += amount;

    if (order.__channel === "ONLINE") {
      row.onlineOrders += 1;
      row.onlineRevenue += amount;
      return;
    }

    row.posOrders += 1;
    row.posRevenue += amount;
  });

  return [...rows.values()]
    .map((row) => ({
      ...row,
      avgOrderValue: row.totalOrders ? Math.round(row.totalRevenue / row.totalOrders) : 0,
    }))
    .sort((left, right) => right.totalRevenue - left.totalRevenue);
}

export function getReportRevenueSourceOrders({ posOrders, onlineOrders }) {
  return getNormalizedRevenueOrders({ posOrders, onlineOrders });
}
