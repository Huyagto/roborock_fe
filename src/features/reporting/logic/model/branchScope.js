const SOURCE_SUPERVISOR_TRANSFER_STATUSES = new Set([
  "PENDING",
  "WAITING_SOURCE_SUPERVISOR",
]);

const RECEIVING_SUPERVISOR_TRANSFER_STATUSES = new Set([
  "IN_TRANSIT",
  "DESTINATION_RECEIVING",
  "DISCREPANCY_REPORTED",
]);

export function collectAssignedBranchIds(user, fallbackBranchId = "") {
  const rawBranches = [
    ...(Array.isArray(user?.branches) ? user.branches : []),
    ...(Array.isArray(user?.assignedBranches) ? user.assignedBranches : []),
    ...(Array.isArray(user?.userBranches) ? user.userBranches : []),
    user?.branch,
    user?.assignedBranch,
    user?.staffProfile?.branch,
  ].filter(Boolean);

  const ids = rawBranches
    .map((item) => item?.branch?.id || item?.id || item?.branchId || "")
    .filter(Boolean)
    .map(String);

  if (!ids.length && fallbackBranchId) return [String(fallbackBranchId)];
  return [...new Set(ids)];
}

export function isSupervisorTransferTask(item, assignedBranchIds = []) {
  const branchIds = assignedBranchIds.map(String);
  const fromBranchId = String(item?.fromWarehouse?.branch?.id || item?.fromWarehouse?.branchId || "");
  const toBranchId = String(item?.toWarehouse?.branch?.id || item?.toWarehouse?.branchId || "");
  const status = String(item?.status || "").toUpperCase();

  return (
    branchIds.includes(fromBranchId)
    && SOURCE_SUPERVISOR_TRANSFER_STATUSES.has(status)
  ) || (
    branchIds.includes(toBranchId)
    && RECEIVING_SUPERVISOR_TRANSFER_STATUSES.has(status)
  );
}
