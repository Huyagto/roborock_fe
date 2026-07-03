export { getDashboardPathForRole, getDashboardPathForUser } from "@/shared/config/roleDashboard";

export const ADMIN_ROLE_KEYS = {
  SYSTEM_ADMIN: "system-admin",
  BOD: "bod",
  HR_MANAGER: "hr",
  PRODUCT_MANAGER: "product-manager",
  OPERATIONS_MANAGER: "operations",
  STORE_SUPERVISOR: "supervisor",
};

export const STAFF_ROLE_KEYS = {
  POS_STAFF: "pos-staff",
  CUSTOMER_SERVICE_STAFF: "service-staff",
  TECHNICAL_STAFF: "tech-staff",
  WAREHOUSE_STAFF: "warehouse-staff",
};

export function normalizeRole(role) {
  return String(role || "").trim().toUpperCase();
}

export function getAdminRoleKey(role) {
  return ADMIN_ROLE_KEYS[normalizeRole(role)] || null;
}

export function getStaffRoleKey(role) {
  return STAFF_ROLE_KEYS[normalizeRole(role)] || null;
}

export function getLegacyDashboardPathForRole(role) {
  const adminRole = getAdminRoleKey(role);
  if (adminRole) return `/admin/${adminRole}`;

  const staffRole = getStaffRoleKey(role);
  if (staffRole) return `/staff/${staffRole}`;

  if (normalizeRole(role) === "CUSTOMER") return "/";
  return null;
}

export function getUserRoleValue(user) {
  return user?.role?.name || user?.role || "";
}
