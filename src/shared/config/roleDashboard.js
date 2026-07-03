import { canAccessPath, getFirstAllowedPath } from "@/shared/lib/access";

export const ROLE_DASHBOARD_PATHS = {
  SYSTEM_ADMIN: "/admin/system-admin",
  BOD: "/admin/bod",
  HR_MANAGER: "/admin/hr",
  PRODUCT_MANAGER: "/admin/product-manager",
  OPERATIONS_MANAGER: "/admin/operations",
  STORE_SUPERVISOR: "/admin/supervisor",
  POS_STAFF: "/staff/pos-staff",
  CUSTOMER_SERVICE_STAFF: "/staff/service-staff",
  TECHNICAL_STAFF: "/staff/tech-staff",
  WAREHOUSE_STAFF: "/staff/warehouse-staff",
  CUSTOMER: "/",
};

function normalizeRoleValue(role) {
  if (!role) return "";
  if (typeof role === "string") return role.trim().toUpperCase();
  if (typeof role === "object") return String(role.name || role.code || role.key || "").trim().toUpperCase();
  return String(role).trim().toUpperCase();
}

export function getDashboardPathForRole(role) {
  return ROLE_DASHBOARD_PATHS[normalizeRoleValue(role)] || null;
}

export function getDashboardPathForUser(user, fallback = "/") {
  const preferredPath = getDashboardPathForRole(user?.role);
  if (preferredPath && canAccessPath(user, preferredPath)) return preferredPath;

  const permissionPath = getFirstAllowedPath(user, null);
  if (permissionPath) return permissionPath;

  return preferredPath || fallback;
}
