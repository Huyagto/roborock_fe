export function getScopedUsers({ canUseSupervisorViews, users, branches }) {
  const userRows = Array.isArray(users) ? users : [];
  if (!canUseSupervisorViews) return userRows;

  const branchRows = Array.isArray(branches) ? branches : [];
  const assignedBranchIds = new Set(branchRows.map((branch) => Number(branch.id)));
  if (!assignedBranchIds.size) return [];

  return userRows.filter((item) => {
    const itemBranches = Array.isArray(item.branches)
      ? item.branches
      : Array.isArray(item.assignedBranches)
        ? item.assignedBranches
        : [];
    return itemBranches.some((branch) => assignedBranchIds.has(Number(branch.id || branch.branchId)));
  });
}

export function getUserRoleOptions({ roles, users }) {
  const roleRows = Array.isArray(roles) ? roles : [];
  const userRows = Array.isArray(users) ? users : [];
  if (roleRows.length) return roleRows;

  const map = new Map();
  userRows.forEach((item) => {
    if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
  });
  return [...map.values()];
}
