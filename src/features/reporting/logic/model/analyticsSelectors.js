function buildRevenueOrderSignature(order, channel) {
  return [
    channel,
    String(order?.id || ""),
    String(order?.createdAt || order?.updatedAt || ""),
    String(order?.totalAmount || 0),
    String(order?.branch?.id || order?.branchId || ""),
  ].join("|");
}

function isRevenueEligibleOrder(order, channel) {
  const status = String(order?.status || "").toUpperCase();

  if (channel === "POS") {
    return ["PAID", "COMPLETED"].includes(status);
  }

  return ["CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING", "DELIVERED", "COMPLETED"].includes(status);
}

function getNormalizedRevenueOrders({ posOrders, onlineOrders }) {
  const rows = new Map();
  const appendOrders = (orders, channel) => {
    (orders || []).forEach((order) => {
      if (!isRevenueEligibleOrder(order, channel)) return;

      const signature = buildRevenueOrderSignature(order, channel);
      if (rows.has(signature)) return;
      rows.set(signature, { ...order, __channel: channel });
    });
  };

  appendOrders(posOrders, "POS");
  appendOrders(onlineOrders, "ONLINE");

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

export function filterRevenueOrdersByBranch(orders, branchId) {
  const normalizedBranchId = String(branchId || "");
  if (!normalizedBranchId) return orders || [];

  return (orders || []).filter((order) => (
    String(order?.branch?.id || order?.branchId || "") === normalizedBranchId
  ));
}
