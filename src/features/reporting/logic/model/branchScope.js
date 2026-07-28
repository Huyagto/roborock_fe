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
