export { getDashboardPathForRole, getDashboardPathForUser } from "@/shared/config/roleDashboard";

export const ADMIN_ROLE_KEYS = {
  SYSTEM_ADMIN: "system-admin",
  BOD: "bod",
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

function extractRoleValue(role) {
  if (!role) return "";
  if (typeof role === "string") return role;
  if (typeof role === "object") return role.code || role.key || role.name || "";
  return String(role);
}

export function getAdminRoleKey(role) {
  return ADMIN_ROLE_KEYS[normalizeRole(extractRoleValue(role))] || null;
}

export function getStaffRoleKey(role) {
  return STAFF_ROLE_KEYS[normalizeRole(extractRoleValue(role))] || null;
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
  return extractRoleValue(user?.role);
}

export function isCustomerUser(user) {
  return normalizeRole(getUserRoleValue(user)) === "CUSTOMER";
}

