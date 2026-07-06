import { getCustomerLabel } from "@/features/workbench/utils/workbenchShared";

export function getScopedUsers({ canUseSupervisorViews, users, branches }) {
  if (!canUseSupervisorViews) return users;

  const assignedBranchIds = new Set(branches.map((branch) => Number(branch.id)));
  if (!assignedBranchIds.size) return [];

  return users.filter((item) => {
    const itemBranches = item.branches || item.assignedBranches || [];
    return itemBranches.some((branch) => assignedBranchIds.has(Number(branch.id || branch.branchId)));
  });
}

export function getUserRoleOptions({ roles, users }) {
  if (roles.length) return roles;

  const map = new Map();
  users.forEach((item) => {
    if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
  });
  return [...map.values()];
}

export function getFilteredCustomers({ customerSearch, customers }) {
  const query = customerSearch.trim().toLowerCase();
  if (!query) return customers;
  return customers.filter((customer) => (
    getCustomerLabel(customer).toLowerCase().includes(query)
    || String(customer.phone || "").toLowerCase().includes(query)
    || String(customer.email || "").toLowerCase().includes(query)
  ));
}
